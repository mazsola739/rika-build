import { compareIso, today } from '../utils/date'
import { readStored, writeStored } from '../utils/storage'
import { getDb, putPhoto, readPhoto, resetDb, saveDb } from './db'
import { countStatuses, maxForLine, outstanding } from './logic'
import type {
  AppDefaults,
  CatalogItem,
  Company,
  Grn,
  GrnInput,
  GrnMethod,
  ItemCategory,
  ItemStatus,
  Project,
  PurchaseOrder,
  Requisition,
  RequisitionInput,
  RequisitionType,
  Supplier,
  Workspace,
} from './types'

/* ---------- Simulated network ---------- */

let latency = 350
export function setApiLatency(ms: number) {
  latency = ms
}

async function respond<T>(produce: () => T): Promise<T> {
  if (latency > 0) await new Promise((resolve) => setTimeout(resolve, latency))
  const result = produce()
  return structuredClone(result)
}

class ApiError extends Error {}

/** `Array.find` for references that must exist: a missing record is an error, not `undefined`. */
function findOrThrow<T>(list: T[], match: (item: T) => boolean, what: string): T {
  const found = list.find(match)
  if (found === undefined) throw new ApiError(`${what} does not exist`)
  return found
}

const uid = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`

/* ---------- Workspace & user ---------- */

const WORKSPACE_KEY = 'rika-build:workspace'
const DEFAULTS_KEY = 'rika-build:defaults'

export function currentWorkspaceId(): string {
  const { workspaces } = getDb()
  const stored = readStored<string>(WORKSPACE_KEY, 'ws-north')
  const workspace = workspaces.find((ws) => ws.id === stored) ?? workspaces[0]
  if (!workspace) throw new ApiError('There are no realms')
  return workspace.id
}

export const getWorkspaces = () =>
  respond<{ workspaces: Workspace[]; currentId: string }>(() => ({
    workspaces: getDb().workspaces,
    currentId: currentWorkspaceId(),
  }))

export const switchWorkspace = (id: string) =>
  respond(() => {
    if (!getDb().workspaces.some((ws) => ws.id === id)) throw new ApiError('Unknown realm')
    writeStored(WORKSPACE_KEY, id)
    return id
  })

export interface CurrentUser {
  name: string
  initials: string
  email: string
  companyName: string
  workspaceName: string
}

export const getCurrentUser = () =>
  respond<CurrentUser>(() => {
    const { user, workspaces } = getDb()
    const workspace = findOrThrow(workspaces, (ws) => ws.id === currentWorkspaceId(), 'The realm')
    return {
      name: `${user.firstName} ${user.lastName}`,
      initials: `${user.firstName[0]}${user.lastName[0]}`,
      email: user.email,
      companyName: `${user.organisation} · ${workspace.name}`,
      workspaceName: workspace.name,
    }
  })

export function readDefaults(): AppDefaults {
  return readStored<AppDefaults>(DEFAULTS_KEY, {
    requisitionType: 'Material',
    grnMethod: 'Delivery',
  })
}

export const getDefaults = () => respond(readDefaults)

export const saveDefaults = (defaults: AppDefaults) =>
  respond(() => {
    writeStored(DEFAULTS_KEY, defaults)
    return defaults
  })

export const resetDemoData = () => respond(() => resetDb())

/* ---------- Master data ---------- */

const inWorkspace = <T extends { workspaceId: string }>(rows: T[]) =>
  rows.filter((row) => row.workspaceId === currentWorkspaceId())

const workspaceCompanyIds = () => new Set(inWorkspace(getDb().companies).map((c) => c.id))

const matches = (text: string, search?: string) =>
  !search || text.toLowerCase().includes(search.trim().toLowerCase())

export const getCompanies = () => respond<Company[]>(() => inWorkspace(getDb().companies))

export const getProjects = (companyId: string | null, search?: string) =>
  respond<Project[]>(() => {
    const allowed = workspaceCompanyIds()
    return getDb().projects.filter(
      (p) =>
        allowed.has(p.companyId) &&
        (!companyId || p.companyId === companyId) &&
        matches(`${p.code} ${p.name}`, search),
    )
  })

export const getSuppliers = (search?: string) =>
  respond<Supplier[]>(() =>
    inWorkspace(getDb().suppliers).filter((s) => matches(`${s.code} ${s.name}`, search)),
  )

export const getCategories = (parentKey: string | null) =>
  respond<ItemCategory[]>(() => getDb().categories.filter((c) => c.parentKey === parentKey))

function descendantKeys(key: string): Set<string> {
  const keys = new Set([key])
  let grew = true
  while (grew) {
    grew = false
    for (const category of getDb().categories) {
      if (category.parentKey && keys.has(category.parentKey) && !keys.has(category.key)) {
        keys.add(category.key)
        grew = true
      }
    }
  }
  return keys
}

export const getCatalogItems = (options: { categoryKey?: string | null; search?: string }) =>
  respond<CatalogItem[]>(() => {
    const keys = options.categoryKey ? descendantKeys(options.categoryKey) : null
    return getDb().catalog.filter(
      (item) =>
        (!keys || keys.has(item.categoryKey)) &&
        matches(`${item.code} ${item.description}`, options.search),
    )
  })

export const getCatalogItemsByCode = (codes: string[]) =>
  respond<CatalogItem[]>(() => getDb().catalog.filter((item) => codes.includes(item.code)))

/* ---------- Joined views ---------- */

export interface RequisitionView extends Requisition {
  company: Company
  project: Project
}

function viewRequisition(r: Requisition): RequisitionView {
  const { companies, projects } = getDb()
  return {
    ...r,
    company: findOrThrow(companies, (c) => c.id === r.companyId, 'The guild'),
    project: findOrThrow(projects, (p) => p.id === r.projectId, 'The quest'),
  }
}

export interface GrnView extends Grn {
  company: Company
  project: Project
  supplier: Supplier
  order: PurchaseOrder
}

function viewGrn(g: Grn): GrnView {
  const { companies, projects, suppliers, orders } = getDb()
  return {
    ...g,
    company: findOrThrow(companies, (c) => c.id === g.companyId, 'The guild'),
    project: findOrThrow(projects, (p) => p.id === g.projectId, 'The quest'),
    supplier: findOrThrow(suppliers, (s) => s.id === g.supplierId, 'The merchant'),
    order: findOrThrow(orders, (o) => o.number === g.orderNumber, 'The pact'),
  }
}

export interface OrderView extends PurchaseOrder {
  company: Company
  project: Project
  supplier: Supplier
}

function viewOrder(o: PurchaseOrder): OrderView {
  const { companies, projects, suppliers } = getDb()
  return {
    ...o,
    company: findOrThrow(companies, (c) => c.id === o.companyId, 'The guild'),
    project: findOrThrow(projects, (p) => p.id === o.projectId, 'The quest'),
    supplier: findOrThrow(suppliers, (s) => s.id === o.supplierId, 'The merchant'),
  }
}

/* ---------- Requisitions ---------- */

export type RequisitionTab = 'All' | 'Draft' | 'Ordered' | 'Approved' | 'Pending' | 'Rejected'
export type SortOrder = 'asc' | 'desc'

export interface RequisitionQuery {
  tab: RequisitionTab
  sortBy: 'created' | 'required'
  order: SortOrder
  type: RequisitionType | 'All'
  companyIds: string[]
  projectIds: string[]
}

function matchesTab(r: Requisition, tab: RequisitionTab): boolean {
  if (tab === 'Draft') return r.isDraft
  if (r.isDraft) return false
  if (tab === 'All') return true
  const counts = countStatuses(r)
  if (tab === 'Approved') return counts.Approved + counts.Quoted > 0
  return counts[tab as ItemStatus] > 0
}

function requiredSortDate(r: Requisition): string | null {
  if (r.type === 'Material') return r.requiredDate
  const dates = r.items.map((i) => i.onHireDate).filter(Boolean) as string[]
  return dates.sort()[0] ?? null
}

export const listRequisitions = (query: RequisitionQuery) =>
  respond<RequisitionView[]>(() => {
    const rows = inWorkspace(getDb().requisitions).filter(
      (r) =>
        matchesTab(r, query.tab) &&
        (query.type === 'All' || r.type === query.type) &&
        (query.companyIds.length === 0 || query.companyIds.includes(r.companyId)) &&
        (query.projectIds.length === 0 || query.projectIds.includes(r.projectId)),
    )
    const key = query.sortBy === 'created' ? (r: Requisition) => r.createdDate : requiredSortDate
    rows.sort((a, b) => compareIso(key(a), key(b)) * (query.order === 'asc' ? 1 : -1))
    return rows.map(viewRequisition)
  })

export const getRequisitionProjects = () =>
  respond<Project[]>(() => {
    const ids = new Set(inWorkspace(getDb().requisitions).map((r) => r.projectId))
    return getDb().projects.filter((p) => ids.has(p.id))
  })

function findRequisition(id: string): Requisition {
  const found = inWorkspace(getDb().requisitions).find((r) => r.id === id)
  if (!found) throw new ApiError('Wish scroll not found')
  return found
}

export const getRequisition = (id: string) =>
  respond<RequisitionView>(() => viewRequisition(findRequisition(id)))

function buildItems(input: RequisitionInput, previous: Requisition | null) {
  const { catalog } = getDb()
  const codes = new Set<string>()
  return input.items.map((entry, index) => {
    if (codes.has(entry.itemCode)) throw new ApiError('The wish scroll contains duplicate wares')
    codes.add(entry.itemCode)
    const item = catalog.find((c) => c.code === entry.itemCode)
    if (!item) throw new ApiError(`Unknown ware ${entry.itemCode}`)
    const old = previous?.items.find((i) => i.itemCode === entry.itemCode)
    return {
      id: old?.id ?? `${uid('ri')}-${index}`,
      itemCode: item.code,
      description: item.description,
      info: item.info,
      unit: item.unit,
      qty: entry.qty,
      status: 'Pending' as ItemStatus,
      onHireDate: input.type === 'Plant' ? entry.onHireDate : null,
      offHireDate: input.type === 'Plant' ? entry.offHireDate : null,
      rejectionReason: null,
      orderNumber: null,
    }
  })
}

function checkCompanyProject(input: RequisitionInput) {
  const project = getDb().projects.find((p) => p.id === input.projectId)
  if (
    !project ||
    project.companyId !== input.companyId ||
    !workspaceCompanyIds().has(input.companyId)
  )
    throw new ApiError('The guild/quest combination does not exist')
}

export const saveRequisitionDraft = (id: string | null, input: RequisitionInput) =>
  respond<RequisitionView>(() => {
    checkCompanyProject(input)
    const db = getDb()
    if (id) {
      const existing = findRequisition(id)
      if (!existing.isDraft) throw new ApiError('Only drafts can be edited')
      Object.assign(existing, {
        companyId: input.companyId,
        projectId: input.projectId,
        type: input.type,
        requiredDate: input.type === 'Material' ? input.requiredDate : null,
        items: buildItems(input, existing),
      })
      saveDb()
      return viewRequisition(existing)
    }
    const draftCount = db.requisitions.filter((r) => r.number.startsWith('D-')).length + 1
    const created: Requisition = {
      id: uid('r'),
      workspaceId: currentWorkspaceId(),
      number: `D-${String(draftCount).padStart(4, '0')}`,
      companyId: input.companyId,
      projectId: input.projectId,
      type: input.type,
      requiredDate: input.type === 'Material' ? input.requiredDate : null,
      createdDate: today(),
      createdBy: `${db.user.firstName} ${db.user.lastName}`,
      isDraft: true,
      items: buildItems(input, null),
    }
    db.requisitions.push(created)
    saveDb()
    return viewRequisition(created)
  })

export const submitRequisition = (id: string) =>
  respond<RequisitionView>(() => {
    const db = getDb()
    const requisition = findRequisition(id)
    if (!requisition.isDraft) throw new ApiError('This wish scroll is already sealed')
    if (requisition.items.some((i) => !(i.qty > 0)))
      throw new ApiError('Ware quantity must be greater than 0')
    if (requisition.type === 'Material' && (requisition.requiredDate ?? '') < today())
      throw new ApiError('The required date should be greater than or equal to today')
    db.counters.requisition += 1
    requisition.number = `W-${db.counters.requisition}`
    requisition.isDraft = false
    requisition.createdDate = today()
    saveDb()
    return viewRequisition(requisition)
  })

export const deleteRequisition = (id: string) =>
  respond(() => {
    const db = getDb()
    const requisition = findRequisition(id)
    const deletable =
      requisition.isDraft ||
      requisition.items.every((i) => i.status === 'Pending' || i.status === 'Rejected')
    if (!deletable) throw new ApiError('Wares on this wish scroll are already being processed')
    db.requisitions = db.requisitions.filter((r) => r.id !== id)
    saveDb()
    return id
  })

/* ---------- Orders ---------- */

export interface OrderQuery {
  companyId: string
  method: GrnMethod
  orderNumber?: string
  projectId?: string
  supplierId?: string
}

export const searchOrders = (query: OrderQuery) =>
  respond<OrderView[]>(() =>
    inWorkspace(getDb().orders)
      .filter(
        (o) =>
          o.companyId === query.companyId &&
          (!query.orderNumber || o.number === query.orderNumber.trim()) &&
          (!query.projectId || o.projectId === query.projectId) &&
          (!query.supplierId || o.supplierId === query.supplierId) &&
          o.lines.some((line) => maxForLine(line, query.method) > 0),
      )
      .sort((a, b) => compareIso(b.createdDate, a.createdDate))
      .map(viewOrder),
  )

export const getOrder = (number: string) =>
  respond<OrderView>(() => {
    const order = inWorkspace(getDb().orders).find((o) => o.number === number)
    if (!order) throw new ApiError('Pact not found')
    return viewOrder(order)
  })

/* ---------- GRN ---------- */

export type GrnTab = 'Open' | 'Submitted'

export interface GrnQuery {
  tab: GrnTab
  sortBy: 'created' | 'delivery'
  order: SortOrder
  method: GrnMethod | 'All'
  supplierIds: string[]
  projectIds: string[]
}

export const listGrns = (query: GrnQuery) =>
  respond<GrnView[]>(() => {
    const rows = inWorkspace(getDb().grns).filter(
      (g) =>
        g.isDraft === (query.tab === 'Open') &&
        (query.method === 'All' || g.method === query.method) &&
        (query.supplierIds.length === 0 || query.supplierIds.includes(g.supplierId)) &&
        (query.projectIds.length === 0 || query.projectIds.includes(g.projectId)),
    )
    const key = (g: Grn) => (query.sortBy === 'created' ? g.createdDate : g.deliveryDate)
    rows.sort((a, b) => compareIso(key(a), key(b)) * (query.order === 'asc' ? 1 : -1))
    return rows.map(viewGrn)
  })

export const getGrnFilterOptions = () =>
  respond<{ suppliers: Supplier[]; projects: Project[] }>(() => {
    const grns = inWorkspace(getDb().grns)
    const supplierIds = new Set(grns.map((g) => g.supplierId))
    const projectIds = new Set(grns.map((g) => g.projectId))
    return {
      suppliers: getDb().suppliers.filter((s) => supplierIds.has(s.id)),
      projects: getDb().projects.filter((p) => projectIds.has(p.id)),
    }
  })

function findGrn(id: string): Grn {
  const found = inWorkspace(getDb().grns).find((g) => g.id === id)
  if (!found) throw new ApiError('Cart arrival not found')
  return found
}

export const getGrn = (id: string) => respond<GrnView>(() => viewGrn(findGrn(id)))

function checkGrnInput(input: GrnInput): PurchaseOrder {
  const order = inWorkspace(getDb().orders).find((o) => o.number === input.orderNumber)
  if (!order) throw new ApiError('Pact not found')
  for (const entry of input.lines) {
    const line = order.lines.find((l) => l.lineNumber === entry.lineNumber)
    if (!line) throw new ApiError(`Unknown pact line ${entry.lineNumber}`)
    if (entry.qty < 0 || entry.qty > maxForLine(line, input.method))
      throw new ApiError(`Line ${entry.lineNumber}: quantity is out of range`)
  }
  return order
}

export const saveGrnDraft = (id: string | null, input: GrnInput) =>
  respond<GrnView>(() => {
    const order = checkGrnInput(input)
    const fields = {
      method: input.method,
      reference: input.reference.trim(),
      deliveryDate: input.deliveryDate,
      lines: input.lines
        .filter((l) => l.qty > 0)
        .map((l) => ({ lineNumber: l.lineNumber, qty: l.qty })),
      receiptPhotos: input.receiptPhotos,
      itemPhotos: input.itemPhotos,
    }
    if (id) {
      const existing = findGrn(id)
      if (!existing.isDraft) throw new ApiError('This cart arrival is already sealed')
      Object.assign(existing, fields)
      saveDb()
      return viewGrn(existing)
    }
    const created: Grn = {
      id: uid('g'),
      workspaceId: currentWorkspaceId(),
      orderNumber: order.number,
      companyId: order.companyId,
      projectId: order.projectId,
      supplierId: order.supplierId,
      createdDate: today(),
      submittedDate: null,
      isDraft: true,
      ...fields,
    }
    getDb().grns.push(created)
    saveDb()
    return viewGrn(created)
  })

export const submitGrn = (id: string) =>
  respond<GrnView>(() => {
    const grn = findGrn(id)
    if (!grn.isDraft) throw new ApiError('This cart arrival is already sealed')
    const order = checkGrnInput({ ...grn, lines: grn.lines })
    if (grn.lines.every((l) => l.qty <= 0))
      throw new ApiError('Enter a received quantity for at least one ware')
    for (const entry of grn.lines) {
      const line = findOrThrow(
        order.lines,
        (l) => l.lineNumber === entry.lineNumber,
        `Line ${entry.lineNumber}`,
      )
      entry.deliveredBefore = line.qtyDelivered
      line.qtyDelivered += grn.method === 'Delivery' ? entry.qty : -entry.qty
      entry.deliveredAfter = line.qtyDelivered
    }
    grn.isDraft = false
    grn.submittedDate = today()
    saveDb()
    return viewGrn(grn)
  })

export const deleteGrn = (id: string) =>
  respond(() => {
    const grn = findGrn(id)
    if (!grn.isDraft) throw new ApiError("Sealed cart arrivals can't be deleted")
    getDb().grns = getDb().grns.filter((g) => g.id !== id)
    saveDb()
    return id
  })

/* ---------- Photos ---------- */

export const uploadPhoto = (dataUrl: string) =>
  respond(() => {
    const id = uid('img')
    putPhoto(id, dataUrl)
    return id
  })

export function photoUrl(id: string): string | undefined {
  return readPhoto(id)
}

export { outstanding }
