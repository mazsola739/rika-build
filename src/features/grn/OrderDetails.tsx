import { useNavigate, useParams, useSearchParams } from 'react-router'
import { useOrder } from '../../api/hooks'
import type { GrnMethod } from '../../api/types'
import { Page } from '../../components/Page'
import { Button, EmptyState, SectionTitle, SkeletonList } from '../../components/ui'
import { ChestX } from '../../icons'
import { CartJourney } from './CartRoad'
import styles from './grn.module.css'
import { MethodLane, OrderCard, OrderLineSummary } from './shared'

export function OrderDetails() {
  const { orderNumber } = useParams()
  const [params] = useSearchParams()
  const method = (params.get('method') as GrnMethod | null) ?? 'Delivery'
  const navigate = useNavigate()
  const { data: order, isLoading, isError } = useOrder(orderNumber)

  return (
    <Page
      title="Pact details"
      footer={
        order && (
          <Button
            block
            onClick={() => navigate(`/grn/orders/${order.number}/new?method=${method}`)}
          >
            Continue
          </Button>
        )
      }
    >
      {isLoading ? (
        <SkeletonList rows={3} />
      ) : isError || !order ? (
        <EmptyState icon={<ChestX size={28} />} title="Failed to load the pact" />
      ) : (
        <>
          <MethodLane method={method} />
          <OrderCard order={order} />
          {method === 'Delivery' && (
            <>
              <SectionTitle>The cart's journey</SectionTitle>
              <div className={styles.journeyPanel}>
                <CartJourney order={order} />
              </div>
            </>
          )}
          <SectionTitle>Wares</SectionTitle>
          <div className={`${styles.lines} ${styles.section}`}>
            {order.lines.map((line) => (
              <OrderLineSummary key={line.lineNumber} line={line} method={method} />
            ))}
          </div>
          <div style={{ height: 24 }} />
        </>
      )}
    </Page>
  )
}
