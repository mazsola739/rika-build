import { addDays, today } from '../utils/date'
import type {
  CatalogItem,
  Company,
  Database,
  Grn,
  ItemCategory,
  ItemStatus,
  OrderLine,
  Project,
  PurchaseOrder,
  Requisition,
  RequisitionItem,
  Supplier,
  Workspace,
} from './types'

/** Fictional demo data. Dates are relative to "today" so the demo always looks current. */

const workspaces: Workspace[] = [
  { id: 'ws-north', name: 'Northern realm' },
  { id: 'ws-south', name: 'Southern realm' },
]

const companies: Company[] = [
  { id: 'c-01', workspaceId: 'ws-north', code: '01', name: "Rika's Royal Builders" },
  { id: 'c-02', workspaceId: 'ws-north', code: '02', name: 'Oakheart Homesteaders' },
  { id: 'c-03', workspaceId: 'ws-north', code: '03', name: 'Stonegate Bridgewrights' },
  { id: 'c-11', workspaceId: 'ws-south', code: '11', name: 'Mermaid Harbour Masons' },
  { id: 'c-12', workspaceId: 'ws-south', code: '12', name: 'Greenmeadow Pixie Works' },
]

const projects: Project[] = [
  {
    id: 'p-101',
    companyId: 'c-01',
    code: '101',
    name: 'Moonwell Tower',
    address: ['1 Moonwell Lane', 'Starfall'],
    postcode: 'SF1 1MW',
  },
  {
    id: 'p-102',
    companyId: 'c-01',
    code: '102',
    name: 'Maple Wand Academy',
    address: ['Maple Wand Hill', 'Northwood'],
    postcode: 'NW3 8MW',
  },
  {
    id: 'p-103',
    companyId: 'c-01',
    code: '103',
    name: 'Elderwood Scribe Hall',
    address: ['44 Quill Street'],
    postcode: 'QS4 4EH',
  },
  {
    id: 'p-104',
    companyId: 'c-01',
    code: '104',
    name: 'Unicorn Stables',
    address: ['Rainbow Square'],
    postcode: 'RS1 1US',
  },
  {
    id: 'p-201',
    companyId: 'c-02',
    code: '201',
    name: 'Willow Hollow Cottages',
    address: ['Willow Lane', 'Mosswick'],
    postcode: 'MW2 5WH',
  },
  {
    id: 'p-202',
    companyId: 'c-02',
    code: '202',
    name: 'Apple Orchard Burrows',
    address: ['Bramble Way'],
    postcode: 'BW7 3AO',
  },
  {
    id: 'p-301',
    companyId: 'c-03',
    code: '301',
    name: 'Troll Bridge Repair',
    address: ['Troll Bridge Road'],
    postcode: 'TB9 1TR',
  },
  {
    id: 'p-302',
    companyId: 'c-03',
    code: '302',
    name: 'Northgate Dragon Road',
    address: ['Dragon Pass', 'Northgate'],
    postcode: 'NG5 6DR',
  },
  {
    id: 'p-1101',
    companyId: 'c-11',
    code: '1101',
    name: 'Mermaid Lagoon Towers',
    address: ['Lagoon Walk'],
    postcode: 'LW1 4ML',
  },
  {
    id: 'p-1201',
    companyId: 'c-12',
    code: '1201',
    name: 'Fairy Ring Meadows',
    address: ['Toadstool Lane'],
    postcode: 'TL8 2FR',
  },
]

const suppliers: Supplier[] = [
  {
    id: 's-01',
    workspaceId: 'ws-north',
    code: 'BRK01',
    name: 'Gnome Brickworks',
    address: ['Unit 4, Kiln Hollow'],
    postcode: 'KH1 4GB',
  },
  {
    id: 's-02',
    workspaceId: 'ws-north',
    code: 'STL02',
    name: 'Dwarven Forge',
    address: ['Anvil Lane', 'Under the Grey Mountain'],
    postcode: 'GM2 9DF',
  },
  {
    id: 's-03',
    workspaceId: 'ws-north',
    code: 'HIR03',
    name: 'Golem Hire Hollow',
    address: ['Golem Yard, Millbrook'],
    postcode: 'MB3 2GH',
  },
  {
    id: 's-04',
    workspaceId: 'ws-north',
    code: 'TMB04',
    name: 'Elderwood Timber',
    address: ['Sawmill Glade'],
    postcode: 'SG6 1ET',
  },
  {
    id: 's-05',
    workspaceId: 'ws-north',
    code: 'CON05',
    name: 'Moonstone Mortar Co',
    address: ['Moonstone Quarry'],
    postcode: 'MQ4 7MM',
  },
  {
    id: 's-11',
    workspaceId: 'ws-south',
    code: 'BLD11',
    name: 'Mermaid Cove Supplies',
    address: ['Coral Dock'],
    postcode: 'CD1 1MC',
  },
]

const categories: ItemCategory[] = [
  { key: 'mat', name: 'Provisions', parentKey: null },
  { key: 'mat-agg', name: 'Moonsand & mortar', parentKey: 'mat' },
  { key: 'mat-tim', name: 'Enchanted timber', parentKey: 'mat' },
  { key: 'mat-stl', name: 'Dwarf steel & rivets', parentKey: 'mat' },
  { key: 'ppe', name: 'Protective charms', parentKey: null },
  { key: 'plt', name: 'Golems', parentKey: null },
  { key: 'plt-ear', name: 'Digging golems', parentKey: 'plt' },
  { key: 'plt-acc', name: 'Climbing golems', parentKey: 'plt' },
  { key: 'plt-tool', name: 'Spell tools', parentKey: 'plt' },
]

const catalog: CatalogItem[] = [
  {
    code: 'AGG-001',
    description: 'Moonsand, 1 tonne sack',
    info: 'Washed, 0-4 mm',
    unit: 'BAG',
    categoryKey: 'mat-agg',
  },
  {
    code: 'AGG-002',
    description: 'Pebble path base, 1 tonne sack',
    info: null,
    unit: 'BAG',
    categoryKey: 'mat-agg',
  },
  {
    code: 'AGG-010',
    description: 'Moonstone mortar 25 kg',
    info: 'CEM I 52.5N',
    unit: 'BAG',
    categoryKey: 'mat-agg',
  },
  {
    code: 'TIM-001',
    description: 'Elderwood beam 47 x 100 mm, 4.8 m',
    info: 'Treated',
    unit: 'EACH',
    categoryKey: 'mat-tim',
  },
  {
    code: 'TIM-004',
    description: 'Oak leaf board 2440 x 1220 x 18 mm',
    info: 'WBP structural',
    unit: 'SHEET',
    categoryKey: 'mat-tim',
  },
  {
    code: 'TIM-007',
    description: 'Cloud board 2400 x 1200 x 12.5 mm',
    info: 'Tapered edge',
    unit: 'SHEET',
    categoryKey: 'mat-tim',
  },
  {
    code: 'STL-002',
    description: 'Dwarf steel rod 12 mm, 6 m',
    info: null,
    unit: 'EACH',
    categoryKey: 'mat-stl',
  },
  {
    code: 'STL-010',
    description: 'Beanstalk pole 21 ft',
    info: null,
    unit: 'EACH',
    categoryKey: 'mat-stl',
  },
  {
    code: 'STL-021',
    description: 'Gnome screws M10 x 100, box of 50',
    info: 'Zinc plated',
    unit: 'BOX',
    categoryKey: 'mat-stl',
  },
  {
    code: 'PPE-001',
    description: 'Enchanted helmet, white',
    info: 'EN 397',
    unit: 'EACH',
    categoryKey: 'ppe',
  },
  {
    code: 'PPE-004',
    description: 'Dragonhide gloves, size 9',
    info: 'Level C',
    unit: 'PAIR',
    categoryKey: 'ppe',
  },
  {
    code: 'PPE-009',
    description: 'Glow-worm vest, XL',
    info: null,
    unit: 'EACH',
    categoryKey: 'ppe',
  },
  {
    code: 'PLT-001',
    description: 'Digging golem, small',
    info: 'With 3 buckets',
    unit: 'WEEK',
    categoryKey: 'plt-ear',
  },
  {
    code: 'PLT-002',
    description: 'Carrying golem 3 t',
    info: null,
    unit: 'WEEK',
    categoryKey: 'plt-ear',
  },
  {
    code: 'PLT-010',
    description: 'Lifting golem 8 m',
    info: 'Indoor use',
    unit: 'WEEK',
    categoryKey: 'plt-acc',
  },
  {
    code: 'PLT-011',
    description: 'Beanstalk tower 6.2 m',
    info: null,
    unit: 'WEEK',
    categoryKey: 'plt-acc',
  },
  {
    code: 'PLT-020',
    description: 'Rock-breaker wand, heavy',
    info: null,
    unit: 'WEEK',
    categoryKey: 'plt-tool',
  },
  {
    code: 'PLT-021',
    description: 'Stone-cutting wand 300 mm',
    info: null,
    unit: 'WEEK',
    categoryKey: 'plt-tool',
  },
]

function catalogItem(code: string): CatalogItem {
  const item = catalog.find((entry) => entry.code === code)
  if (!item) throw new Error(`Unknown catalogue item ${code}`)
  return item
}

function reqItem(
  id: string,
  code: string,
  qty: number,
  status: ItemStatus,
  extra: Partial<RequisitionItem> = {},
): RequisitionItem {
  const item = catalogItem(code)
  return {
    id,
    itemCode: code,
    description: item.description,
    info: item.info,
    unit: item.unit,
    qty,
    status,
    onHireDate: null,
    offHireDate: null,
    rejectionReason: null,
    orderNumber: null,
    ...extra,
  }
}

function buildRequisitions(): Requisition[] {
  const t = today()
  const base = {
    workspaceId: 'ws-north',
    createdBy: 'Rika Wandmaker',
  }
  return [
    {
      ...base,
      id: 'r-1',
      number: 'W-10418',
      companyId: 'c-01',
      projectId: 'p-101',
      type: 'Material',
      requiredDate: addDays(t, 3),
      createdDate: addDays(t, -21),
      isDraft: false,
      items: [
        reqItem('ri-1', 'AGG-001', 12, 'Ordered', { orderNumber: '71560' }),
        reqItem('ri-2', 'AGG-010', 40, 'Rejected', {
          rejectionReason: 'There is moonsand left at the quest',
        }),
      ],
    },
    {
      ...base,
      id: 'r-2',
      number: 'W-10421',
      companyId: 'c-01',
      projectId: 'p-102',
      type: 'Plant',
      requiredDate: null,
      createdDate: addDays(t, -14),
      isDraft: false,
      items: [
        reqItem('ri-3', 'PLT-001', 1, 'Ordered', {
          onHireDate: addDays(t, -10),
          offHireDate: addDays(t, 18),
          orderNumber: '71563',
        }),
        reqItem('ri-4', 'PLT-002', 2, 'Ordered', {
          onHireDate: addDays(t, -10),
          offHireDate: null,
          orderNumber: '71563',
        }),
      ],
    },
    {
      ...base,
      id: 'r-3',
      number: 'W-10425',
      companyId: 'c-01',
      projectId: 'p-103',
      type: 'Material',
      requiredDate: addDays(t, 5),
      createdDate: addDays(t, -9),
      isDraft: false,
      items: [
        reqItem('ri-5', 'TIM-004', 30, 'Approved'),
        reqItem('ri-6', 'TIM-007', 80, 'Quoted'),
        reqItem('ri-7', 'STL-021', 6, 'Pending'),
      ],
    },
    {
      ...base,
      id: 'r-4',
      number: 'W-10427',
      companyId: 'c-02',
      projectId: 'p-201',
      type: 'Material',
      requiredDate: addDays(t, 7),
      createdDate: addDays(t, -6),
      isDraft: false,
      items: [reqItem('ri-8', 'PPE-001', 25, 'Pending'), reqItem('ri-9', 'PPE-009', 25, 'Pending')],
    },
    {
      ...base,
      id: 'r-5',
      number: 'W-10430',
      companyId: 'c-03',
      projectId: 'p-301',
      type: 'Plant',
      requiredDate: null,
      createdDate: addDays(t, -4),
      isDraft: false,
      items: [
        reqItem('ri-10', 'PLT-010', 1, 'Rejected', {
          onHireDate: addDays(t, 2),
          offHireDate: addDays(t, 30),
          rejectionReason: 'Use the lifting golem already at the quest',
        }),
      ],
    },
    {
      ...base,
      id: 'r-6',
      number: 'W-10433',
      companyId: 'c-01',
      projectId: 'p-104',
      type: 'Material',
      requiredDate: addDays(t, 10),
      createdDate: addDays(t, -2),
      isDraft: false,
      items: [
        reqItem('ri-11', 'STL-002', 120, 'Approved'),
        reqItem('ri-12', 'STL-010', 60, 'Ordered', { orderNumber: '71567' }),
        reqItem('ri-13', 'AGG-002', 8, 'Pending'),
      ],
    },
    {
      ...base,
      id: 'r-7',
      number: 'W-10434',
      companyId: 'c-02',
      projectId: 'p-202',
      type: 'Plant',
      requiredDate: null,
      createdDate: addDays(t, -1),
      isDraft: false,
      items: [
        reqItem('ri-14', 'PLT-020', 2, 'Pending', {
          onHireDate: addDays(t, 3),
          offHireDate: addDays(t, 10),
        }),
        reqItem('ri-15', 'PLT-021', 1, 'Pending', { onHireDate: addDays(t, 3), offHireDate: null }),
      ],
    },
    {
      ...base,
      id: 'r-8',
      number: 'D-0001',
      companyId: 'c-01',
      projectId: 'p-101',
      type: 'Material',
      requiredDate: addDays(t, 4),
      createdDate: addDays(t, -1),
      isDraft: true,
      items: [reqItem('ri-16', 'PPE-004', 20, 'Pending')],
    },
    {
      ...base,
      workspaceId: 'ws-south',
      id: 'r-9',
      number: 'W-20101',
      companyId: 'c-11',
      projectId: 'p-1101',
      type: 'Material',
      requiredDate: addDays(t, 6),
      createdDate: addDays(t, -3),
      isDraft: false,
      items: [reqItem('ri-17', 'AGG-010', 50, 'Pending')],
    },
  ]
}

function line(lineNumber: string, code: string, ordered: number, delivered: number): OrderLine {
  const item = catalogItem(code)
  return {
    lineNumber,
    itemCode: code,
    description: item.description,
    unit: item.unit,
    qtyOrdered: ordered,
    qtyDelivered: delivered,
  }
}

function buildOrders(): PurchaseOrder[] {
  const t = today()
  return [
    {
      number: '71560',
      workspaceId: 'ws-north',
      companyId: 'c-01',
      projectId: 'p-101',
      supplierId: 's-01',
      createdDate: addDays(t, -18),
      deliveryDate: addDays(t, -2),
      lines: [line('001', 'AGG-001', 12, 6), line('002', 'AGG-002', 10, 10)],
    },
    {
      number: '71563',
      workspaceId: 'ws-north',
      companyId: 'c-01',
      projectId: 'p-102',
      supplierId: 's-03',
      createdDate: addDays(t, -12),
      deliveryDate: addDays(t, -10),
      lines: [line('001', 'PLT-001', 1, 1), line('002', 'PLT-002', 2, 1)],
    },
    {
      number: '71567',
      workspaceId: 'ws-north',
      companyId: 'c-01',
      projectId: 'p-104',
      supplierId: 's-02',
      createdDate: addDays(t, -2),
      deliveryDate: addDays(t, 1),
      lines: [
        line('001', 'STL-010', 60, 0),
        line('002', 'STL-021', 10, 0),
        line('003', 'STL-002', 40, 0),
      ],
    },
    {
      number: '71570',
      workspaceId: 'ws-north',
      companyId: 'c-01',
      projectId: 'p-103',
      supplierId: 's-04',
      createdDate: addDays(t, -5),
      deliveryDate: addDays(t, 0),
      lines: [
        line('001', 'TIM-001', 150, 50),
        line('002', 'TIM-004', 30, 0),
        line('003', 'TIM-007', 80, 20),
      ],
    },
    {
      number: '71574',
      workspaceId: 'ws-north',
      companyId: 'c-02',
      projectId: 'p-201',
      supplierId: 's-05',
      createdDate: addDays(t, -3),
      deliveryDate: addDays(t, 2),
      lines: [line('001', 'AGG-010', 100, 40), line('002', 'AGG-001', 6, 0)],
    },
    {
      number: '71578',
      workspaceId: 'ws-north',
      companyId: 'c-03',
      projectId: 'p-301',
      supplierId: 's-01',
      createdDate: addDays(t, -1),
      deliveryDate: addDays(t, 4),
      lines: [line('001', 'PPE-001', 30, 0), line('002', 'PPE-009', 30, 0)],
    },
    {
      number: '81201',
      workspaceId: 'ws-south',
      companyId: 'c-11',
      projectId: 'p-1101',
      supplierId: 's-11',
      createdDate: addDays(t, -4),
      deliveryDate: addDays(t, 1),
      lines: [line('001', 'AGG-010', 50, 0)],
    },
  ]
}

function buildGrns(): Grn[] {
  const t = today()
  return [
    {
      id: 'g-1',
      workspaceId: 'ws-north',
      orderNumber: '71560',
      companyId: 'c-01',
      projectId: 'p-101',
      supplierId: 's-01',
      method: 'Delivery',
      reference: 'DN-55120',
      deliveryDate: addDays(t, -6),
      createdDate: addDays(t, -6),
      submittedDate: addDays(t, -6),
      isDraft: false,
      lines: [
        { lineNumber: '001', qty: 6, deliveredBefore: 0, deliveredAfter: 6 },
        { lineNumber: '002', qty: 10, deliveredBefore: 0, deliveredAfter: 10 },
      ],
      receiptPhotos: [],
      itemPhotos: [],
    },
    {
      id: 'g-2',
      workspaceId: 'ws-north',
      orderNumber: '71570',
      companyId: 'c-01',
      projectId: 'p-103',
      supplierId: 's-04',
      method: 'Delivery',
      reference: 'ET-8841',
      deliveryDate: addDays(t, -3),
      createdDate: addDays(t, -3),
      submittedDate: addDays(t, -3),
      isDraft: false,
      lines: [
        { lineNumber: '001', qty: 50, deliveredBefore: 0, deliveredAfter: 50 },
        { lineNumber: '003', qty: 20, deliveredBefore: 0, deliveredAfter: 20 },
      ],
      receiptPhotos: [],
      itemPhotos: [],
    },
    {
      id: 'g-3',
      workspaceId: 'ws-north',
      orderNumber: '71574',
      companyId: 'c-02',
      projectId: 'p-201',
      supplierId: 's-05',
      method: 'Delivery',
      reference: 'MM-20931',
      deliveryDate: addDays(t, -1),
      createdDate: addDays(t, -1),
      submittedDate: addDays(t, -1),
      isDraft: false,
      lines: [{ lineNumber: '001', qty: 40, deliveredBefore: 0, deliveredAfter: 40 }],
      receiptPhotos: [],
      itemPhotos: [],
    },
    {
      id: 'g-4',
      workspaceId: 'ws-north',
      orderNumber: '71567',
      companyId: 'c-01',
      projectId: 'p-104',
      supplierId: 's-02',
      method: 'Delivery',
      reference: 'DF-1007',
      deliveryDate: t,
      createdDate: t,
      submittedDate: null,
      isDraft: true,
      lines: [{ lineNumber: '001', qty: 30 }],
      receiptPhotos: [],
      itemPhotos: [],
    },
  ]
}

export function createSeed(): Database {
  return {
    version: 1,
    user: {
      firstName: 'Rika',
      lastName: 'Wandmaker',
      email: 'demo@rika-build.app',
      organisation: 'RikaBuild',
    },
    workspaces,
    companies,
    projects,
    suppliers,
    categories,
    catalog,
    requisitions: buildRequisitions(),
    orders: buildOrders(),
    grns: buildGrns(),
    counters: { requisition: 10440 },
  }
}
