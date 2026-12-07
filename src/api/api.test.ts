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

describe('ordering from merchants', () => {
  const blessedIds = ['ri-20', 'ri-21', 'ri-22']

  it('only offers merchants that carry every chosen ware, the cheapest first', async () => {
    const quotes = await api.getMerchantQuotes('r-11', blessedIds)
    expect(quotes.map((q) => q.supplier.name)).toEqual(['Moonstone Mortar Co', 'Gnome Brickworks'])
    const [first] = quotes
    expect(first?.lines).toHaveLength(3)
    expect(first?.total).toBe(first?.lines.reduce((sum, line) => sum + line.total, 0))
    expect((first?.deliveryDate ?? '') > today()).toBe(true)
  })

  it('seals a pact: a new pact number, the wares sent by owl, the cart on its way', async () => {
    const order = await api.placeOrder({
      requisitionId: 'r-11',
      itemIds: ['ri-20', 'ri-22'],
      supplierId: 's-01',
    })
    expect(order.number).toBe('71621')
    expect(order.supplier.name).toBe('Gnome Brickworks')
    expect(
      order.lines.map((l) => [l.lineNumber, l.itemCode, l.qtyOrdered, l.qtyDelivered]),
    ).toEqual([
      ['001', 'AGG-001', 10, 0],
      ['002', 'PPE-001', 12, 0],
    ])

    const requisition = await api.getRequisition('r-11')
    const byId = Object.fromEntries(requisition.items.map((i) => [i.id, i]))
    expect(byId['ri-20']).toMatchObject({ status: 'Ordered', orderNumber: '71621' })
    expect(byId['ri-21']).toMatchObject({ status: 'Approved', orderNumber: null })

    const carts = await api.listCartsOnTheWay({ supplierIds: [], projectIds: [] })
    expect(carts[0]?.number).toBe('71621')
    const found = await api.searchOrders({
      companyId: 'c-02',
      method: 'Delivery',
      orderNumber: '71621',
    })
    expect(found).toHaveLength(1)

    const next = await api.placeOrder({
      requisitionId: 'r-11',
      itemIds: ['ri-21'],
      supplierId: 's-05',
    })
    expect(next.number).toBe('71622')
  })

  it('refuses wares that are not blessed, and merchants that lack a ware', async () => {
    await expect(
      api.placeOrder({ requisitionId: 'r-3', itemIds: ['ri-7'], supplierId: 's-04' }),
    ).rejects.toThrow(/blessed/)
    await expect(
      api.placeOrder({ requisitionId: 'r-11', itemIds: blessedIds, supplierId: 's-02' }),
    ).rejects.toThrow(/does not carry/)
    await api.placeOrder({ requisitionId: 'r-11', itemIds: ['ri-20'], supplierId: 's-01' })
    await expect(
      api.placeOrder({ requisitionId: 'r-11', itemIds: ['ri-20'], supplierId: 's-01' }),
    ).rejects.toThrow(/blessed/)
  })
})

describe('golems', () => {
  it('summons an ordered golem and then releases it', async () => {
    const summoned = await api.summonGolem('r-2', 'ri-4')
    expect(summoned.items.find((i) => i.id === 'ri-4')?.summonedOn).toBe(today())
    await expect(api.summonGolem('r-2', 'ri-4')).rejects.toThrow(/summoned/)

    const released = await api.releaseGolem('r-2', 'ri-4')
    expect(released.items.find((i) => i.id === 'ri-4')?.releasedOn).toBe(today())
    await expect(api.releaseGolem('r-2', 'ri-4')).rejects.toThrow(/released/)
  })

  it('does not summon a golem that is only blessed', async () => {
    await expect(api.summonGolem('r-10', 'ri-18')).rejects.toThrow()
  })
})
