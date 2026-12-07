import { skipToken, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import * as api from './api'
import type { AppDefaults, GrnInput, OrderPlacement, RequisitionInput } from './types'

type CartQuery = Parameters<typeof api.listCartsOnTheWay>[0]

export const keys = {
  user: ['user'] as const,
  workspaces: ['workspaces'] as const,
  defaults: ['defaults'] as const,
  companies: ['companies'] as const,
  projects: (companyId: string | null, search: string) => ['projects', companyId, search] as const,
  suppliers: (search: string) => ['suppliers', search] as const,
  categories: (parent: string | null) => ['categories', parent] as const,
  catalog: (category: string | null, search: string) => ['catalog', category, search] as const,
  requisitions: (query?: api.RequisitionQuery) => ['requisitions', query ?? {}] as const,
  requisition: (id: string) => ['requisition', id] as const,
  requisitionProjects: ['requisitionProjects'] as const,
  orders: (query: api.OrderQuery) => ['orders', query] as const,
  order: (number: string) => ['order', number] as const,
  carts: (query: CartQuery) => ['carts', query] as const,
  quotes: (requisitionId: string, itemIds: string[]) => ['quotes', requisitionId, itemIds] as const,
  grns: (query?: api.GrnQuery) => ['grns', query ?? {}] as const,
  grn: (id: string) => ['grn', id] as const,
  grnFilters: ['grnFilters'] as const,
}

/* ---------- Queries ---------- */

export const useCurrentUser = () => useQuery({ queryKey: keys.user, queryFn: api.getCurrentUser })
export const useWorkspaces = () =>
  useQuery({ queryKey: keys.workspaces, queryFn: api.getWorkspaces })
export const useDefaults = () => useQuery({ queryKey: keys.defaults, queryFn: api.getDefaults })
export const useCompanies = () => useQuery({ queryKey: keys.companies, queryFn: api.getCompanies })

export const useProjects = (companyId: string | null, search = '', enabled = true) =>
  useQuery({
    queryKey: keys.projects(companyId, search),
    queryFn: () => api.getProjects(companyId, search),
    enabled,
  })

export const useSuppliers = (search = '', enabled = true) =>
  useQuery({
    queryKey: keys.suppliers(search),
    queryFn: () => api.getSuppliers(search),
    enabled,
  })

export const useCategories = (parentKey: string | null, enabled = true) =>
  useQuery({
    queryKey: keys.categories(parentKey),
    queryFn: () => api.getCategories(parentKey),
    enabled,
  })

export const useCatalog = (categoryKey: string | null, search: string, enabled = true) =>
  useQuery({
    queryKey: keys.catalog(categoryKey, search),
    queryFn: () => api.getCatalogItems({ categoryKey, search }),
    enabled,
  })

export const useRequisitions = (query: api.RequisitionQuery) =>
  useQuery({ queryKey: keys.requisitions(query), queryFn: () => api.listRequisitions(query) })

export const useRequisition = (id: string | undefined) =>
  useQuery({
    queryKey: keys.requisition(id ?? ''),
    queryFn: id ? () => api.getRequisition(id) : skipToken,
    retry: false,
  })

export const useRequisitionProjects = () =>
  useQuery({ queryKey: keys.requisitionProjects, queryFn: api.getRequisitionProjects })

export const useOrders = (query: api.OrderQuery | null) =>
  useQuery({
    queryKey: keys.orders(query ?? ({} as api.OrderQuery)),
    queryFn: query ? () => api.searchOrders(query) : skipToken,
  })

export const useOrder = (number: string | undefined) =>
  useQuery({
    queryKey: keys.order(number ?? ''),
    queryFn: number ? () => api.getOrder(number) : skipToken,
    retry: false,
  })

export const useCartsOnTheWay = (query: CartQuery, enabled = true) =>
  useQuery({
    queryKey: keys.carts(query),
    queryFn: () => api.listCartsOnTheWay(query),
    enabled,
  })

export const useMerchantQuotes = (requisitionId: string | undefined, itemIds: string[]) =>
  useQuery({
    queryKey: keys.quotes(requisitionId ?? '', itemIds),
    queryFn:
      requisitionId && itemIds.length > 0
        ? () => api.getMerchantQuotes(requisitionId, itemIds)
        : skipToken,
    retry: false,
  })

export const useGrns = (query: api.GrnQuery) =>
  useQuery({ queryKey: keys.grns(query), queryFn: () => api.listGrns(query) })

export const useGrn = (id: string | undefined) =>
  useQuery({
    queryKey: keys.grn(id ?? ''),
    queryFn: id ? () => api.getGrn(id) : skipToken,
    retry: false,
  })

export const useGrnFilterOptions = () =>
  useQuery({ queryKey: keys.grnFilters, queryFn: api.getGrnFilterOptions })

/* ---------- Mutations ---------- */

function useInvalidate() {
  const client = useQueryClient()
  return (...prefixes: string[]) =>
    Promise.all(prefixes.map((prefix) => client.invalidateQueries({ queryKey: [prefix] })))
}

export function useSaveRequisitionDraft() {
  const invalidate = useInvalidate()
  return useMutation({
    mutationFn: ({ id, input }: { id: string | null; input: RequisitionInput }) =>
      api.saveRequisitionDraft(id, input),
    onSuccess: () => invalidate('requisitions', 'requisition', 'requisitionProjects'),
  })
}

export function useSubmitRequisition() {
  const invalidate = useInvalidate()
  return useMutation({
    mutationFn: async ({ id, input }: { id: string | null; input: RequisitionInput }) => {
      const draft = await api.saveRequisitionDraft(id, input)
      return api.submitRequisition(draft.id)
    },
    onSettled: () => invalidate('requisitions', 'requisition', 'requisitionProjects'),
  })
}

export function useDeleteRequisition() {
  const invalidate = useInvalidate()
  return useMutation({
    mutationFn: (id: string) => api.deleteRequisition(id),
    onSuccess: () => invalidate('requisitions', 'requisitionProjects'),
  })
}

export function useSaveGrnDraft() {
  const invalidate = useInvalidate()
  return useMutation({
    mutationFn: ({ id, input }: { id: string | null; input: GrnInput }) =>
      api.saveGrnDraft(id, input),
    onSuccess: () => invalidate('grns', 'grn', 'grnFilters'),
  })
}

export function useSubmitGrn() {
  const invalidate = useInvalidate()
  return useMutation({
    mutationFn: async ({ id, input }: { id: string | null; input: GrnInput }) => {
      const draft = await api.saveGrnDraft(id, input)
      return api.submitGrn(draft.id)
    },
    onSettled: () => invalidate('grns', 'grn', 'grnFilters', 'orders', 'order', 'carts'),
  })
}

export function useDeleteGrn() {
  const invalidate = useInvalidate()
  return useMutation({
    mutationFn: (id: string) => api.deleteGrn(id),
    onSuccess: () => invalidate('grns', 'grnFilters'),
  })
}

export function usePlaceOrder() {
  const invalidate = useInvalidate()
  return useMutation({
    mutationFn: (placement: OrderPlacement) => api.placeOrder(placement),
    onSuccess: () => invalidate('requisitions', 'requisition', 'orders', 'order', 'carts'),
  })
}

export function useHireGolem() {
  const invalidate = useInvalidate()
  return useMutation({
    mutationFn: (args: { requisitionId: string; itemId: string; action: 'summon' | 'release' }) =>
      args.action === 'summon'
        ? api.summonGolem(args.requisitionId, args.itemId)
        : api.releaseGolem(args.requisitionId, args.itemId),
    onSuccess: () => invalidate('requisitions', 'requisition'),
  })
}

export function useSaveDefaults() {
  const invalidate = useInvalidate()
  return useMutation({
    mutationFn: (defaults: AppDefaults) => api.saveDefaults(defaults),
    onSuccess: () => invalidate('defaults'),
  })
}

export function useSwitchWorkspace() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.switchWorkspace(id),
    onSuccess: () => client.invalidateQueries(),
  })
}

export function useResetDemo() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: api.resetDemoData,
    onSuccess: () => client.invalidateQueries(),
  })
}
