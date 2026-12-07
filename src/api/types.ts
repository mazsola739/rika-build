export interface Workspace {
  id: string
  name: string
}

interface User {
  firstName: string
  lastName: string
  email: string
  organisation: string
}

export interface Company {
  id: string
  workspaceId: string
  code: string
  name: string
}

export interface Project {
  id: string
  companyId: string
  code: string
  name: string
  address: string[]
  postcode: string
}

export interface Supplier {
  id: string
  workspaceId: string
  code: string
  name: string
  address: string[]
  postcode: string
}

export interface ItemCategory {
  key: string
  name: string
  parentKey: string | null
}

export interface CatalogItem {
  code: string
  description: string
  info: string | null
  unit: string
  categoryKey: string
}

/* ---------- Requisitions ---------- */

export type RequisitionType = 'Material' | 'Plant'
export type ItemStatus = 'Pending' | 'Approved' | 'Quoted' | 'Ordered' | 'Rejected'

export interface RequisitionItem {
  id: string
  itemCode: string
  description: string
  info: string | null
  unit: string
  qty: number
  status: ItemStatus
  onHireDate: string | null
  offHireDate: string | null
  rejectionReason: string | null
  orderNumber: string | null
  /** Golems only: the day the golem really arrived on the quest, and the day it went home. */
  summonedOn: string | null
  releasedOn: string | null
}

export interface Requisition {
  id: string
  workspaceId: string
  number: string
  companyId: string
  projectId: string
  type: RequisitionType
  /** Material only: required delivery date (ISO date). */
  requiredDate: string | null
  createdDate: string
  createdBy: string
  isDraft: boolean
  items: RequisitionItem[]
}

interface RequisitionItemInput {
  itemCode: string
  qty: number
  onHireDate: string | null
  offHireDate: string | null
}

export interface RequisitionInput {
  companyId: string
  projectId: string
  type: RequisitionType
  requiredDate: string | null
  items: RequisitionItemInput[]
}

/* ---------- Merchants' price lists ---------- */

/** What a merchant asks for one unit of a ware (in gold crowns) and how many days the cart takes. */
export interface MerchantOffer {
  supplierId: string
  itemCode: string
  price: number
  leadDays: number
}

export interface OrderPlacement {
  requisitionId: string
  itemIds: string[]
  supplierId: string
}

/* ---------- Orders & GRN ---------- */

export interface OrderLine {
  lineNumber: string
  itemCode: string
  description: string
  unit: string
  qtyOrdered: number
  qtyDelivered: number
}

export interface PurchaseOrder {
  number: string
  workspaceId: string
  companyId: string
  projectId: string
  supplierId: string
  createdDate: string
  deliveryDate: string
  lines: OrderLine[]
}

export type GrnMethod = 'Delivery' | 'Return'

interface GrnLine {
  lineNumber: string
  qty: number
  /** Filled on submit so the details screen can show the quantities at that moment. */
  deliveredBefore?: number
  deliveredAfter?: number
}

export interface Grn {
  id: string
  workspaceId: string
  orderNumber: string
  companyId: string
  projectId: string
  supplierId: string
  method: GrnMethod
  reference: string
  deliveryDate: string
  createdDate: string
  submittedDate: string | null
  isDraft: boolean
  lines: GrnLine[]
  receiptPhotos: string[]
  itemPhotos: string[]
}

export interface GrnInput {
  orderNumber: string
  method: GrnMethod
  reference: string
  deliveryDate: string
  lines: { lineNumber: string; qty: number }[]
  receiptPhotos: string[]
  itemPhotos: string[]
}

/* ---------- Settings ---------- */

export interface AppDefaults {
  requisitionType: RequisitionType
  grnMethod: GrnMethod
}

export interface Database {
  version: number
  user: User
  workspaces: Workspace[]
  companies: Company[]
  projects: Project[]
  suppliers: Supplier[]
  categories: ItemCategory[]
  catalog: CatalogItem[]
  requisitions: Requisition[]
  orders: PurchaseOrder[]
  grns: Grn[]
  offers: MerchantOffer[]
  counters: { requisition: number; order: number }
}
