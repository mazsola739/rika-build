import { today } from '../utils/date'
import type { GrnMethod, ItemStatus, OrderLine, Requisition, RequisitionType } from './types'

/* ---------- Requisition status ---------- */

export type StatusCounts = Record<ItemStatus, number> & { total: number }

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

export interface RequisitionFormErrors {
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

export interface GrnFormErrors {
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
