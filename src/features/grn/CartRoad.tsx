import type { CSSProperties } from 'react'
import type { OrderView } from '../../api/api'
import { CART_STAGES, type CartStage, cartStage, departureDate } from '../../api/logic'
import { CoveredWagon } from '../../icons'
import { formatLong, today } from '../../utils/date'
import { cartStageLabel } from '../shared/labels'
import styles from './CartRoad.module.css'

/**
 * The road from the merchant's yard to the quest, with the four stops of a pact's cart.
 * `animate` lets the cart roll from the start to where it is now (once, when a pact is sealed);
 * with reduced motion it simply appears there.
 */
export function CartRoad({ stage, animate = false }: { stage: CartStage; animate?: boolean }) {
  const current = CART_STAGES.indexOf(stage)
  return (
    <div
      className={styles.road}
      data-animate={animate}
      style={{ '--stage': current } as CSSProperties}
    >
      <div className={styles.track} aria-hidden>
        <span className={styles.fill} />
      </div>
      <span className={styles.cart} aria-hidden>
        <span className={styles.wagon}>
          <CoveredWagon size={30} />
        </span>
      </span>
      <ol className={styles.stages} aria-label="The cart's journey">
        {CART_STAGES.map((name, index) => {
          const state = index < current ? 'done' : index === current ? 'current' : 'todo'
          return (
            <li
              key={name}
              data-state={state}
              aria-current={state === 'current' ? 'step' : undefined}
              style={{ '--i': index } as CSSProperties}
            >
              <span className={styles.dot} aria-hidden />
              <span className={styles.label}>{cartStageLabel[name]}</span>
              {state === 'done' && <span className="visually-hidden">, behind it</span>}
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/** One sentence about the cart, under the road. */
export function cartStory(
  order: Pick<OrderView, 'createdDate' | 'deliveryDate' | 'lines' | 'supplier'>,
  now: string = today(),
): string {
  const stage = cartStage(order, now)
  if (stage === 'Arrived') {
    return order.lines.every((line) => line.qtyDelivered >= line.qtyOrdered)
      ? 'Every ware has reached the quest.'
      : 'The first wares are at the quest; the rest are still to come.'
  }
  if (stage === 'Loaded')
    return `Packed at ${order.supplier.name}; the cart sets off on ${formatLong(departureDate(order))}.`
  if (stage === 'Road') {
    return order.deliveryDate >= now
      ? `Rolling towards the quest, due on ${formatLong(order.deliveryDate)}.`
      : `Due since ${formatLong(order.deliveryDate)}: the roads must be muddy.`
  }
  return `${order.supplier.name} has the pact and is getting the wares ready.`
}

export function CartJourney({ order, animate }: { order: OrderView; animate?: boolean }) {
  return (
    <div className={styles.journey}>
      <CartRoad stage={cartStage(order)} animate={animate} />
      <p className={styles.story}>{cartStory(order)}</p>
    </div>
  )
}
