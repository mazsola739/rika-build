import { useEffect, useRef, useState } from 'react'
import type { OrderView } from '../../api/api'
import { maxForLine, progressFor, remainingAfter } from '../../api/logic'
import type { GrnMethod, OrderLine } from '../../api/types'
import { Button, Pill } from '../../components/ui'
import { CoveredWagon, Quill, SpiralBack, StarCheck } from '../../icons'
import { methodLabel, typeLabel } from '../shared/labels'
import styles from './grn.module.css'

export const methodIcon = { Delivery: CoveredWagon, Return: SpiralBack } as const

export function MethodLane({ method }: { method: GrnMethod }) {
  const Icon = methodIcon[method]
  return (
    <div className={styles.methodLane}>
      <Icon size={20} />
      {methodLabel[method]}
    </div>
  )
}

export function OrderCard({ order }: { order: OrderView }) {
  return (
    <div className={styles.orderCard}>
      <div className={styles.rowTop}>
        <span className={styles.rowDate}>
          {order.company.code} • {order.number}
        </span>
        <span className={styles.pills}>
          <Pill outline>{typeLabel.Material}</Pill>
          <Pill tone="success">Open</Pill>
        </span>
      </div>
      <span className={styles.supplier}>{order.supplier.name}</span>
      <span className={styles.rowTitle}>
        {order.project.code} {order.project.name}
      </span>
      <span className={styles.rowMeta}>
        {[...order.supplier.address, order.supplier.postcode].join(', ')}
      </span>
    </div>
  )
}

/** Read-only order line, as shown on the order details screen. */
export function OrderLineSummary({ line, method }: { line: OrderLine; method: GrnMethod }) {
  const done = method === 'Delivery' ? line.qtyDelivered : 0
  const remain = method === 'Delivery' ? maxForLine(line, method) : line.qtyDelivered
  const progress =
    method === 'Delivery' && line.qtyOrdered ? line.qtyDelivered / line.qtyOrdered : 0
  return (
    <article className={styles.line}>
      <LineHeader line={line} />
      <div className={styles.progress} aria-hidden>
        <span style={{ width: `${Math.round(progress * 100)}%` }} />
      </div>
      <Figures
        ordered={line.qtyOrdered}
        methodLabel={method === 'Delivery' ? 'Delivered' : 'Returned'}
        done={done}
        remain={remain}
      />
    </article>
  )
}

function LineHeader({ line, editable }: { line: OrderLine; editable?: boolean }) {
  return (
    <div className={styles.lineHeader}>
      <span className={styles.lineNumber}>{line.lineNumber}</span>
      <span className={styles.lineText}>
        <span className={styles.lineTitle}>{line.description}</span>
        <span className={styles.lineSub}>Unit: {line.unit}</span>
      </span>
      {editable && <Quill size={16} className={styles.editIcon} aria-hidden />}
    </div>
  )
}

function Figures({
  ordered,
  methodLabel,
  done,
  remain,
  highlight,
}: {
  ordered: number
  methodLabel: string
  done: number
  remain: number
  highlight?: boolean
}) {
  return (
    <dl className={styles.figures}>
      <div>
        <dt>In the pact</dt>
        <dd>{ordered}</dd>
      </div>
      <div>
        <dt>{methodLabel}</dt>
        <dd data-highlight={highlight}>{done}</dd>
      </div>
      <div>
        <dt>Remain</dt>
        <dd>{remain}</dd>
      </div>
    </dl>
  )
}

/**
 * Editable GRN line: tap to reveal "Complete" (take everything that can be received/returned)
 * or "Partial" (type a quantity).
 */
export function EditableLine({
  line,
  method,
  qty,
  error,
  onChange,
}: {
  line: OrderLine
  method: GrnMethod
  qty: number
  error?: string
  onChange: (qty: number) => void
}) {
  const [expanded, setExpanded] = useState(false)
  const [partial, setPartial] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const max = maxForLine(line, method)

  useEffect(() => {
    if (partial) inputRef.current?.focus()
  }, [partial])

  const close = () => {
    setPartial(false)
    setExpanded(false)
  }

  return (
    <article className={styles.line} data-editable={max > 0}>
      <button
        type="button"
        className={styles.lineHeader}
        onClick={() => max > 0 && setExpanded(!expanded)}
        aria-expanded={expanded}
        aria-label={`Line ${line.lineNumber}, ${line.description}`}
        disabled={max === 0}
      >
        <span className={styles.lineNumber}>{line.lineNumber}</span>
        <span className={styles.lineText}>
          <span className={styles.lineTitle}>{line.description}</span>
          <span className={styles.lineSub}>
            Unit: {line.unit} · up to {max}
          </span>
        </span>
        {max > 0 && <Quill size={16} className={styles.editIcon} aria-hidden />}
      </button>
      <div className={styles.progress} aria-hidden>
        <span style={{ width: `${Math.round(progressFor(line, method, qty) * 100)}%` }} />
      </div>
      <Figures
        ordered={line.qtyOrdered}
        methodLabel={method === 'Delivery' ? 'This GRN' : 'Returning'}
        done={qty}
        remain={remainingAfter(line, method, qty)}
        highlight
      />
      {expanded && (
        <div className={styles.lineActions}>
          {partial ? (
            <>
              <input
                ref={inputRef}
                inputMode="numeric"
                aria-label={`Quantity for line ${line.lineNumber}`}
                value={qty || ''}
                placeholder="0"
                onChange={(event) => {
                  const digits = event.target.value.replace(/\D/g, '')
                  const next = digits === '' ? 0 : Number(digits)
                  if (next <= max) onChange(next)
                }}
                onBlur={close}
                style={{
                  flex: 1,
                  minHeight: 40,
                  padding: '0 12px',
                  border: '1px solid var(--rb-focus)',
                  borderRadius: 'var(--rb-radius)',
                  background: 'var(--rb-surface)',
                  fontWeight: 700,
                }}
              />
              <Button variant="primary" onClick={close} aria-label="Done">
                <StarCheck size={18} />
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="secondary"
                onClick={() => {
                  onChange(max)
                  close()
                }}
              >
                Complete
              </Button>
              <Button variant="secondary" onClick={() => setPartial(true)}>
                Partial
              </Button>
            </>
          )}
        </div>
      )}
      {error && <p className={styles.lineError}>{error}</p>}
    </article>
  )
}
