import { describe, expect, it } from 'vitest'
import {
  canDeleteRequisition,
  deriveStatus,
  isValid,
  maxForLine,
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
