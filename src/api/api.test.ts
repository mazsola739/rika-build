import { describe, expect, it } from 'vitest'
import { today } from '../utils/date'
import * as api from './api'

const baseQuery: api.RequisitionQuery = {
  tab: 'All',
  sortBy: 'created',
  order: 'desc',
  type: 'All',
  companyIds: [],
  projectIds: [],
}

describe('requisitions', () => {
  it('only lists the current workspace and hides drafts from All', async () => {
    const all = await api.listRequisitions(baseQuery)
    expect(all.length).toBeGreaterThan(0)
    expect(all.every((r) => r.workspaceId === 'ws-north' && !r.isDraft)).toBe(true)

    const drafts = await api.listRequisitions({ ...baseQuery, tab: 'Draft' })
    expect(drafts.every((r) => r.isDraft)).toBe(true)
  })

  it('saves a draft and submits it with a new requisition number', async () => {
    const draft = await api.saveRequisitionDraft(null, {
      companyId: 'c-01',
      projectId: 'p-101',
      type: 'Material',
      requiredDate: today(),
      items: [{ itemCode: 'PPE-001', qty: 5, onHireDate: null, offHireDate: null }],
    })
    expect(draft.isDraft).toBe(true)

    const submitted = await api.submitRequisition(draft.id)
    expect(submitted.isDraft).toBe(false)
    expect(submitted.number).toMatch(/^W-\d+$/)
    expect(submitted.items[0]?.status).toBe('Pending')
  })

  it('rejects a project that belongs to another company', async () => {
    await expect(
      api.saveRequisitionDraft(null, {
        companyId: 'c-02',
        projectId: 'p-101',
        type: 'Material',
        requiredDate: today(),
        items: [{ itemCode: 'PPE-001', qty: 1, onHireDate: null, offHireDate: null }],
      }),
    ).rejects.toThrow(/does not exist/)
  })

  it('refuses to delete a requisition that is already being processed', async () => {
    await expect(api.deleteRequisition('r-1')).rejects.toThrow()
  })
})

describe('GRN', () => {
  it('submitting a delivery moves quantities on the order', async () => {
    const before = await api.getOrder('71570')
    expect(before.lines.find((l) => l.lineNumber === '002')?.qtyDelivered).toBe(0)

    const draft = await api.saveGrnDraft(null, {
      orderNumber: '71570',
      method: 'Delivery',
      reference: 'TEST-1',
      deliveryDate: today(),
      lines: [{ lineNumber: '002', qty: 12 }],
      receiptPhotos: [],
      itemPhotos: [],
    })
    const submitted = await api.submitGrn(draft.id)
    expect(submitted.lines[0]).toMatchObject({ qty: 12, deliveredBefore: 0, deliveredAfter: 12 })

    const after = await api.getOrder('71570')
    expect(after.lines.find((l) => l.lineNumber === '002')?.qtyDelivered).toBe(12)
  })

  it('does not allow receiving more than is outstanding', async () => {
    await expect(
      api.saveGrnDraft(null, {
        orderNumber: '71570',
        method: 'Delivery',
        reference: 'TEST-2',
        deliveryDate: today(),
        lines: [{ lineNumber: '001', qty: 1000 }],
        receiptPhotos: [],
        itemPhotos: [],
      }),
    ).rejects.toThrow(/out of range/)
  })

  it('finds return candidates only where something was delivered', async () => {
    const orders = await api.searchOrders({ companyId: 'c-01', method: 'Return' })
    expect(orders.map((o) => o.number)).not.toContain('71567')
    expect(orders.map((o) => o.number)).toContain('71560')
  })
})
