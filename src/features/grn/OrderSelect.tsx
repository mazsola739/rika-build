import { useNavigate, useSearchParams } from 'react-router'
import { useOrders } from '../../api/hooks'
import type { GrnMethod } from '../../api/types'
import { Page } from '../../components/Page'
import { Button, EmptyState, SkeletonList } from '../../components/ui'
import { ChestSearch } from '../../icons'
import styles from './grn.module.css'
import { OrderCard } from './shared'

export function OrderSelect() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const companyId = params.get('companyId')
  const method = (params.get('method') as GrnMethod | null) ?? 'Delivery'
  const query = companyId
    ? {
        companyId,
        method,
        orderNumber: params.get('orderNumber') ?? undefined,
        projectId: params.get('projectId') ?? undefined,
        supplierId: params.get('supplierId') ?? undefined,
      }
    : null
  const { data, isLoading, isError, refetch } = useOrders(query)

  return (
    <Page title="Cart arrival: choose the pact" backTo="/grn/search">
      {!query ? (
        <EmptyState
          icon={<ChestSearch size={28} />}
          title="Start a new search"
          action={<Button onClick={() => navigate('/grn/search')}>Find order</Button>}
        />
      ) : isLoading ? (
        <SkeletonList rows={3} />
      ) : isError ? (
        <EmptyState
          icon={<ChestSearch size={28} />}
          title="Error loading data"
          action={<Button onClick={() => refetch()}>Try again</Button>}
        />
      ) : data && data.length > 0 ? (
        <ul className={styles.list}>
          {data.map((order) => (
            <li key={order.number}>
              <button
                type="button"
                className={styles.row}
                style={{ padding: 0 }}
                onClick={() => navigate(`/grn/orders/${order.number}?method=${method}`)}
              >
                <OrderCard order={order} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={<ChestSearch size={28} />}
          title="No matches found"
          text={
            method === 'Return'
              ? 'Only pacts with arrived wares can be sent back.'
              : 'Only open pacts with outstanding wares are listed.'
          }
        />
      )}
    </Page>
  )
}
