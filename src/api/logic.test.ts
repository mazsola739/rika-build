import { describe, expect, it } from 'vitest'
import {
  canDeleteRequisition,
  cartStage,
  departureDate,
  deriveStatus,
  isValid,
  maxForLine,
  nextHireAction,
  priceBasket,
  type RequisitionFormItem,
  type RequisitionFormValues,
  remainingAfter,
  validateGrn,
  validateRequisition,
} from './logic'
import type { OrderLine, Requisition, RequisitionItem } from './types'

const NOW = '2026-06-10'

const item = (status: RequisitionItem['status']): RequisitionItem => ({
  id: status,
  itemCode: `X-${status}`,
  description: 'Item',
  info: null,
  unit: 'EACH',
  qty: 1,
  status,
  onHireDate: null,
  offHireDate: null,
  rejectionReason: null,
  orderNumber: null,
  summonedOn: null,
  releasedOn: null,
})

const requisition = (statuses: RequisitionItem['status'][], isDraft = false): Requisition => ({
  id: 'r',
  workspaceId: 'ws',
  number: 'W-1',
  companyId: 'c',
  projectId: 'p',
  type: 'Material',
  requiredDate: NOW,
  createdDate: NOW,
  createdBy: 'Test',
  isDraft,
  items: statuses.map(item),
})

describe('deriveStatus', () => {
  it.each([
    [['Pending', 'Pending'], 'Submitted'],
    [['Rejected'], 'Rejected'],
    [['Approved', 'Approved'], 'Approved'],
    [['Ordered', 'Quoted', 'Rejected'], 'Finished'],
    [['Pending', 'Approved'], 'In progress'],
  ] as const)('%j -> %s', (statuses, expected) => {
    expect(deriveStatus(requisition([...statuses]))).toBe(expected)
  })

  it('reports drafts as Draft', () => {
    expect(deriveStatus(requisition(['Pending'], true))).toBe('Draft')
  })
})

describe('canDeleteRequisition', () => {
  it('allows deleting while nothing has been processed', () => {
    expect(canDeleteRequisition(requisition(['Pending', 'Rejected']))).toBe(true)
  })
  it('blocks deleting once an item is approved or ordered', () => {
    expect(canDeleteRequisition(requisition(['Pending', 'Ordered']))).toBe(false)
  })
})

describe('validateRequisition', () => {
  const item: RequisitionFormItem = {
    itemCode: 'A',
    qty: 2,
    onHireDate: null,
    offHireDate: null,
    offHireUnknown: true,
  }
  const base: RequisitionFormValues = {
    companyId: 'c',
    projectId: 'p',
    type: 'Material',
    requiredDate: NOW,
    items: [item],
  }

  it('accepts a complete material requisition', () => {
    expect(isValid(validateRequisition(base, NOW))).toBe(true)
  })

  it('requires company, project, a future date and items', () => {
    const errors = validateRequisition(
      { ...base, companyId: null, projectId: null, requiredDate: '2026-06-09', items: [] },
      NOW,
    )
    expect(errors.companyId).toBeDefined()
    expect(errors.projectId).toBeDefined()
    expect(errors.requiredDate).toMatch(/past/)
    expect(errors.items).toBeDefined()
  })

  it('rejects zero quantities', () => {
    const errors = validateRequisition({ ...base, items: [{ ...item, qty: 0 }] }, NOW)
    expect(errors.itemErrors.A?.qty).toMatch(/greater than 0/)
  })

  it('checks hire dates for plant', () => {
    const plantItem: RequisitionFormItem = {
      itemCode: 'A',
      qty: 1,
      onHireDate: '2026-06-12',
      offHireDate: '2026-06-11',
      offHireUnknown: false,
    }
    const plant: RequisitionFormValues = {
      ...base,
      type: 'Plant',
      requiredDate: null,
      items: [plantItem],
    }
    expect(validateRequisition(plant, NOW).itemErrors.A?.offHireDate).toMatch(/after/)
    const unknownOffHire = { ...plant, items: [{ ...plantItem, offHireUnknown: true }] }
    expect(isValid(validateRequisition(unknownOffHire, NOW))).toBe(true)
  })
})

describe('GRN quantities', () => {
  const line: OrderLine = {
    lineNumber: '001',
    itemCode: 'A',
    description: 'Item',
    unit: 'EACH',
    qtyOrdered: 10,
    qtyDelivered: 4,
  }

  it('caps deliveries at the outstanding quantity and returns at the delivered quantity', () => {
    expect(maxForLine(line, 'Delivery')).toBe(6)
    expect(maxForLine(line, 'Return')).toBe(4)
  })

  it('computes what remains after this GRN', () => {
    expect(remainingAfter(line, 'Delivery', 2)).toBe(4)
    expect(remainingAfter(line, 'Return', 4)).toBe(0)
  })

  it('validates reference, date and quantities', () => {
    const errors = validateGrn(
      { reference: ' ', deliveryDate: '2026-06-11', method: 'Delivery', quantities: { '001': 7 } },
      [line],
      NOW,
    )
    expect(errors.reference).toBeDefined()
    expect(errors.deliveryDate).toMatch(/future/)
    expect(errors.lineErrors['001']).toBe('Maximum is 6')

    const ok = validateGrn(
      { reference: 'DN-1', deliveryDate: NOW, method: 'Delivery', quantities: { '001': 6 } },
      [line],
      NOW,
    )
    expect(isValid(ok)).toBe(true)
  })
})

describe('priceBasket', () => {
  const wares = [
    { id: 'a', itemCode: 'AGG-001', description: 'Moonsand', unit: 'BAG', qty: 10 },
    { id: 'b', itemCode: 'PPE-001', description: 'Helmet', unit: 'EACH', qty: 3 },
  ]

  it('adds up the lines and waits for the slowest ware', () => {
    const basket = priceBasket(wares, [
      { itemCode: 'AGG-001', price: 14, leadDays: 2 },
      { itemCode: 'PPE-001', price: 3, leadDays: 4 },
    ])
    expect(basket?.lines.map((l) => l.total)).toEqual([140, 9])
    expect(basket?.total).toBe(149)
    expect(basket?.leadDays).toBe(4)
  })

  it('has no basket for a merchant missing a ware, or for no wares', () => {
    expect(priceBasket(wares, [{ itemCode: 'AGG-001', price: 14, leadDays: 2 }])).toBeNull()
    expect(priceBasket([], [])).toBeNull()
  })
})

describe('cartStage', () => {
  const line = (delivered: number): OrderLine => ({
    lineNumber: '001',
    itemCode: 'X',
    description: 'X',
    unit: 'EACH',
    qtyOrdered: 5,
    qtyDelivered: delivered,
  })
  const pact = (createdDate: string, deliveryDate: string, delivered = 0) => ({
    createdDate,
    deliveryDate,
    lines: [line(delivered)],
  })

  it('waits loaded at the merchant until the last three days', () => {
    const order = pact(NOW, '2026-06-15')
    expect(departureDate(order)).toBe('2026-06-12')
    expect(cartStage(order, NOW)).toBe('Loaded')
    expect(cartStage(order, '2026-06-12')).toBe('Road')
  })

  it('goes straight on the road for a quick merchant, and stays there when late', () => {
    expect(cartStage(pact(NOW, '2026-06-11'), NOW)).toBe('Road')
    expect(cartStage(pact('2026-06-01', '2026-06-05'), NOW)).toBe('Road')
  })

  it('has arrived once anything was received', () => {
    expect(cartStage(pact('2026-06-01', '2026-06-20', 1), NOW)).toBe('Arrived')
  })
})

describe('nextHireAction', () => {
  const golem = { status: 'Ordered' as const, summonedOn: null, releasedOn: null }

  it('summons, then releases, then nothing', () => {
    expect(nextHireAction('Plant', golem)).toBe('summon')
    expect(nextHireAction('Plant', { ...golem, summonedOn: NOW })).toBe('release')
    expect(nextHireAction('Plant', { ...golem, summonedOn: NOW, releasedOn: NOW })).toBeNull()
  })

  it('only works for golems in a pact', () => {
    expect(nextHireAction('Material', golem)).toBeNull()
    expect(nextHireAction('Plant', { ...golem, status: 'Approved' })).toBeNull()
  })
})
