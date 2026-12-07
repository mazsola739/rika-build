import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useCartsOnTheWay } from '../../api/hooks'
import { type CartStage, cartStage } from '../../api/logic'
import { Pill, SectionTitle, type Tone } from '../../components/ui'
import { CoveredWagon } from '../../icons'
import { formatShort } from '../../utils/date'
import { cartStageLabel } from '../shared/labels'
import styles from './grn.module.css'

const stageTone: Record<CartStage, Tone> = {
  Sealed: 'info',
  Loaded: 'neutral',
  Road: 'warning',
  Arrived: 'success',
}

/** How many carts show before "Show all". */
const FIRST = 3

/**
 * The pacts whose cart has not reached the quest yet, at the top of the Open tab:
 * a tap opens the pact, and from there its arrival can be written down.
 */
export function CartsOnTheWay({
  supplierIds,
  projectIds,
}: {
  supplierIds: string[]
  projectIds: string[]
}) {
  const navigate = useNavigate()
  const [all, setAll] = useState(false)
  const { data } = useCartsOnTheWay({ supplierIds, projectIds })
  if (!data || data.length === 0) return null
  const shown = all ? data : data.slice(0, FIRST)

  return (
    <section aria-labelledby="carts-on-the-way">
      <SectionTitle
        action={
          data.length > FIRST && (
            <button
              type="button"
              className={styles.textButton}
              aria-expanded={all}
              onClick={() => setAll(!all)}
            >
              {all ? 'Show fewer' : `Show all ${data.length}`}
            </button>
          )
        }
      >
        <span id="carts-on-the-way">Carts on their way</span>
      </SectionTitle>
      <ul className={styles.list}>
        {shown.map((order) => {
          const stage = cartStage(order)
          return (
            <li key={order.number}>
              <button
                type="button"
                className={styles.cartRow}
                onClick={() => navigate(`/grn/orders/${order.number}?method=Delivery`)}
              >
                <CoveredWagon size={26} className={styles.cartIcon} />
                <span className={styles.cartText}>
                  <span className={styles.rowDate}>
                    Pact {order.number} · due {formatShort(order.deliveryDate)}
                  </span>
                  <span className={styles.supplier}>{order.supplier.name}</span>
                  <span className={styles.rowMeta}>
                    {order.project.code} | {order.project.name}
                  </span>
                </span>
                <Pill tone={stageTone[stage]}>{cartStageLabel[stage]}</Pill>
              </button>
            </li>
          )
        })}
      </ul>
      <SectionTitle>Arrivals still unsealed</SectionTitle>
    </section>
  )
}
