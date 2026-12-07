import { addDays, daysBetween, today } from '../utils/date'
import type {
  GrnMethod,
  ItemStatus,
  MerchantOffer,
  OrderLine,
  PurchaseOrder,
  Requisition,
  RequisitionItem,
  RequisitionType,
} from './types'

/* ---------- Requisition status ---------- */

type StatusCounts = Record<ItemStatus, number> & { total: number }

export function countStatuses(requisition: Pick<Requisition, 'items'>): StatusCounts {
  const counts: StatusCounts = {
    Pending: 0,
    Approved: 0,
    Quoted: 0,
    Ordered: 0,
    Rejected: 0,
    total: requisition.items.length,
  }
  for (const item of requisition.items) counts[item.status] += 1
  return counts
}

export type DerivedStatus =
  | 'Draft'
  | 'Submitted'
  | 'Rejected'
  | 'Approved'
  | 'Finished'
  | 'In progress'

/** Overall state of a requisition, derived from its item statuses. */
export function deriveStatus(requisition: Requisition): DerivedStatus {
  if (requisition.isDraft) return 'Draft'
  const c = countStatuses(requisition)
  if (c.total === 0) return 'Submitted'
  if (c.Pending === c.total) return 'Submitted'
  if (c.Rejected === c.total) return 'Rejected'
  if (c.Approved === c.total) return 'Approved'
  if (c.Ordered + c.Quoted + c.Rejected === c.total) return 'Finished'
  return 'In progress'
}

/** A submitted requisition can still be deleted while nobody has acted on its items. */
export function canDeleteRequisition(requisition: Requisition): boolean {
  if (requisition.isDraft) return true
  return requisition.items.every((item) => item.status === 'Pending' || item.status === 'Rejected')
}

/* ---------- Requisition form validation ---------- */

export interface RequisitionFormItem {
  itemCode: string
  qty: number
  onHireDate: string | null
  offHireDate: string | null
  offHireUnknown: boolean
}

export interface RequisitionFormValues {
  companyId: string | null
  projectId: string | null
  type: RequisitionType
  requiredDate: string | null
  items: RequisitionFormItem[]
}

interface RequisitionFormErrors {
  companyId?: string
  projectId?: string
  requiredDate?: string
  items?: string
  itemErrors: Record<string, { qty?: string; onHireDate?: string; offHireDate?: string }>
}

export const MAX_QTY = 9999

export function validateRequisition(
  values: RequisitionFormValues,
  now: string = today(),
): RequisitionFormErrors {
  const errors: RequisitionFormErrors = { itemErrors: {} }
  if (!values.companyId) errors.companyId = 'Select a guild'
  if (!values.projectId) errors.projectId = 'Select a quest'

  if (values.type === 'Material') {
    if (!values.requiredDate) errors.requiredDate = 'Required arrival date is required'
    else if (values.requiredDate < now)
      errors.requiredDate = "The required date can't be in the past"
  }

  if (values.items.length === 0) errors.items = 'Add at least one ware'

  for (const item of values.items) {
    const itemErrors: RequisitionFormErrors['itemErrors'][string] = {}
    if (!(item.qty > 0)) itemErrors.qty = 'Quantity must be greater than 0'
    else if (item.qty > MAX_QTY) itemErrors.qty = `Maximum quantity is ${MAX_QTY}`

    if (values.type === 'Plant') {
      if (!item.onHireDate) itemErrors.onHireDate = 'Summon date is required'
      else if (item.onHireDate < now) itemErrors.onHireDate = "Summon date can't be in the past"

      if (!item.offHireUnknown) {
        if (!item.offHireDate) itemErrors.offHireDate = 'Set a release date or mark it unknown'
        else if (item.onHireDate && item.offHireDate < item.onHireDate)
          itemErrors.offHireDate = 'Release date must be after the summon date'
      }
    }
    if (Object.keys(itemErrors).length > 0) errors.itemErrors[item.itemCode] = itemErrors
  }
  return errors
}

export function isValid(errors: RequisitionFormErrors | GrnFormErrors): boolean {
  return Object.entries(errors).every(([key, value]) =>
    key === 'itemErrors' || key === 'lineErrors'
      ? Object.keys(value as object).length === 0
      : value === undefined,
  )
}

/* ---------- GRN quantities ---------- */

export const outstanding = (line: OrderLine) => Math.max(0, line.qtyOrdered - line.qtyDelivered)

/** Largest quantity a GRN line can carry: what is still to come (delivery) or what arrived (return). */
export function maxForLine(line: OrderLine, method: GrnMethod): number {
  return method === 'Delivery' ? outstanding(line) : line.qtyDelivered
}

export function remainingAfter(line: OrderLine, method: GrnMethod, qty: number): number {
  return Math.max(0, maxForLine(line, method) - qty)
}

export function progressFor(line: OrderLine, method: GrnMethod, qty: number): number {
  const max = maxForLine(line, method)
  return max === 0 ? 0 : Math.min(1, qty / max)
}

/* ---------- GRN form validation ---------- */

interface GrnFormErrors {
  reference?: string
  deliveryDate?: string
  lines?: string
  lineErrors: Record<string, string>
}

export function validateGrn(
  values: {
    reference: string
    deliveryDate: string | null
    method: GrnMethod
    quantities: Record<string, number>
  },
  lines: OrderLine[],
  now: string = today(),
): GrnFormErrors {
  const errors: GrnFormErrors = { lineErrors: {} }
  if (!values.reference.trim()) errors.reference = 'Arrival reference is required'
  if (!values.deliveryDate) errors.deliveryDate = 'Arrival date is required'
  else if (values.deliveryDate > now) errors.deliveryDate = "Arrival date can't be in the future"

  let total = 0
  for (const line of lines) {
    const qty = values.quantities[line.lineNumber] ?? 0
    total += qty
    const max = maxForLine(line, values.method)
    if (qty < 0) errors.lineErrors[line.lineNumber] = "Quantity can't be negative"
    else if (qty > max) errors.lineErrors[line.lineNumber] = `Maximum is ${max}`
  }
  if (total <= 0) errors.lines = 'Enter a received quantity for at least one ware'
  return errors
}

/* ---------- Ordering from merchants ---------- */

/** Only blessed wares can be ordered: awaiting ones need a blessing first, the rest are done. */
export const canOrderItem = (item: Pick<RequisitionItem, 'status'>) => item.status === 'Approved'

interface BasketLine {
  itemId: string
  itemCode: string
  description: string
  unit: string
  qty: number
  price: number
  total: number
}

export interface Basket {
  lines: BasketLine[]
  total: number
  /** The slowest ware decides when the cart can leave, so the whole cart takes this long. */
  leadDays: number
}

/**
 * Prices a basket at one merchant. `null` when the merchant does not carry every ware:
 * one pact goes to one merchant, so a partial basket can't be ordered there.
 */
export function priceBasket(
  items: Pick<RequisitionItem, 'id' | 'itemCode' | 'description' | 'unit' | 'qty'>[],
  offers: Pick<MerchantOffer, 'itemCode' | 'price' | 'leadDays'>[],
): Basket | null {
  if (items.length === 0) return null
  const lines: BasketLine[] = []
  let leadDays = 0
  for (const item of items) {
    const offer = offers.find((o) => o.itemCode === item.itemCode)
    if (!offer) return null
    leadDays = Math.max(leadDays, offer.leadDays)
    lines.push({
      itemId: item.id,
      itemCode: item.itemCode,
      description: item.description,
      unit: item.unit,
      qty: item.qty,
      price: offer.price,
      total: offer.price * item.qty,
    })
  }
  return { lines, total: lines.reduce((sum, line) => sum + line.total, 0), leadDays }
}

/* ---------- The cart's journey ---------- */

export const CART_STAGES = ['Sealed', 'Loaded', 'Road', 'Arrived'] as const
export type CartStage = (typeof CART_STAGES)[number]

/** The cart spends at most this many days on the road; before that it waits loaded at the merchant's. */
const ROAD_DAYS = 3

/** The day the cart leaves the merchant's yard. */
export function departureDate(order: Pick<PurchaseOrder, 'createdDate' | 'deliveryDate'>): string {
  const lead = Math.max(0, daysBetween(order.createdDate, order.deliveryDate))
  return addDays(order.deliveryDate, -Math.min(ROAD_DAYS, lead))
}

/**
 * Where the cart of a pact is: once anything has arrived it is "Arrived", from the departure day
 * it is on the road, and before that the merchant has it loaded. "Sealed" is the starting point.
 */
export function cartStage(
  order: Pick<PurchaseOrder, 'createdDate' | 'deliveryDate' | 'lines'>,
  now: string = today(),
): CartStage {
  if (order.lines.some((line) => line.qtyDelivered > 0)) return 'Arrived'
  if (now >= departureDate(order)) return 'Road'
  if (now >= order.createdDate) return 'Loaded'
  return 'Sealed'
}

/* ---------- Golems on the quest ---------- */

export type HireState = 'Waiting' | 'Summoned' | 'Released'

export function hireState(item: Pick<RequisitionItem, 'summonedOn' | 'releasedOn'>): HireState {
  if (item.releasedOn) return 'Released'
  if (item.summonedOn) return 'Summoned'
  return 'Waiting'
}

/** A golem can be summoned once a merchant has it in a pact, and released once it is here. */
export function nextHireAction(
  type: RequisitionType,
  item: Pick<RequisitionItem, 'status' | 'summonedOn' | 'releasedOn'>,
): 'summon' | 'release' | null {
  if (type !== 'Plant' || item.status !== 'Ordered') return null
  const state = hireState(item)
  if (state === 'Waiting') return 'summon'
  if (state === 'Summoned') return 'release'
  return null
}
