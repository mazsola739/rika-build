import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  KeyboardEvent,
  ReactNode,
  TextareaHTMLAttributes,
} from 'react'
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { Minus, Plus } from '../icons'

import styles from './ui.module.css'

/* ---------- Button ---------- */

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'

export function Button({
  variant = 'primary',
  block,
  className,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
  block?: boolean
}) {
  return (
    <button
      {...rest}
      className={[styles.button, styles[variant], block && styles.block, className]
        .filter(Boolean)
        .join(' ')}
    />
  )
}

/* ---------- Card ---------- */

export function Card({
  children,
  onClick,
  className,
  label,
}: {
  children: ReactNode
  onClick?: () => void
  className?: string
  label?: string
}) {
  const classes = [styles.card, onClick && styles.pressable, className].filter(Boolean).join(' ')
  if (onClick) {
    return (
      <button type="button" className={classes} onClick={onClick} aria-label={label}>
        {children}
      </button>
    )
  }
  return <div className={classes}>{children}</div>
}

/* ---------- Pill ---------- */

export type Tone = 'neutral' | 'info' | 'warning' | 'success' | 'danger' | 'accent' | 'primary'

export function Pill({
  tone = 'neutral',
  outline,
  children,
}: {
  tone?: Tone
  /** Outline pills are used for item types (Material / Plant). */
  outline?: boolean
  children: ReactNode
}) {
  return (
    <span className={[styles.pill, outline ? styles.outline : styles[`tone-${tone}`]].join(' ')}>
      {children}
    </span>
  )
}

/* ---------- Tabs ---------- */

export function Tabs<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T
  options: { value: T; label: string; count?: number }[]
  onChange: (value: T) => void
  label: string
}) {
  const listRef = useRef<HTMLDivElement>(null)
  const scrolledOnce = useRef(false)
  // Which ends of the bar have hidden tabs behind them: those ends fade out.
  const [hidden, setHidden] = useState({ start: false, end: false })

  const updateHidden = useCallback(() => {
    const list = listRef.current
    if (!list) return
    const start = list.scrollLeft > 1
    const end = list.scrollLeft + list.clientWidth < list.scrollWidth - 1
    setHidden((current) =>
      current.start === start && current.end === end ? current : { start, end },
    )
  }, [])

  useEffect(() => {
    const list = listRef.current
    if (!list || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(updateHidden)
    observer.observe(list)
    return () => observer.disconnect()
  }, [updateHidden])

  // Keep the selected tab in the middle of the bar, so it is never cut off at an edge.
  useEffect(() => {
    const list = listRef.current
    const tab = list?.querySelector<HTMLElement>(`[data-value="${value}"]`)
    if (!list || !tab) return
    const smooth =
      scrolledOnce.current && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    list.scrollTo?.({
      left: tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2,
      behavior: smooth ? 'smooth' : 'instant',
    })
    scrolledOnce.current = true
    updateHidden()
  }, [value, updateHidden])

  // Arrow keys, Home and End move between the tabs, as in every tab bar.
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const index = options.findIndex((option) => option.value === value)
    let next: number
    if (event.key === 'ArrowRight') next = (index + 1) % options.length
    else if (event.key === 'ArrowLeft') next = (index - 1 + options.length) % options.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = options.length - 1
    else return
    const option = options[next]
    if (!option) return
    event.preventDefault()
    onChange(option.value)
    listRef.current?.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus()
  }

  return (
    <div
      ref={listRef}
      className={styles.tabs}
      role="tablist"
      aria-label={label}
      data-hidden-start={hidden.start}
      data-hidden-end={hidden.end}
      onScroll={updateHidden}
      onKeyDown={onKeyDown}
      // A mouse wheel has no sideways scroll: let it move the bar.
      onWheel={(event) => {
        if (!event.deltaX) listRef.current?.scrollBy({ left: event.deltaY })
      }}
    >
      {options.map((option) => {
        const selected = option.value === value
        return (
          <button
            type="button"
            key={option.value}
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            data-value={option.value}
            className={styles.tab}
            onClick={() => onChange(option.value)}
          >
            {option.label}
            {option.count !== undefined && <span className={styles.tabCount}>{option.count}</span>}
          </button>
        )
      })}
    </div>
  )
}

/* ---------- Radio option (cards and segmented controls) ---------- */

/** A native radio inside its label: the label carries the look, the hidden input keeps arrow-key support. */
export function RadioOption({
  name,
  checked,
  onChange,
  className,
  children,
}: {
  name: string
  checked: boolean
  onChange: () => void
  className?: string
  children: ReactNode
}) {
  return (
    <label className={className} data-checked={checked}>
      <input
        type="radio"
        name={name}
        className="visually-hidden"
        checked={checked}
        onChange={onChange}
      />
      {children}
    </label>
  )
}

/* ---------- Form fields ---------- */

export function Field({
  label,
  error,
  hint,
  children,
  htmlFor,
}: {
  label: string
  error?: string
  hint?: string
  children: ReactNode
  htmlFor?: string
}) {
  return (
    <div className={styles.field} data-invalid={!!error}>
      <label className={styles.label} htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {error ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : (
        hint && <p className={styles.hint}>{hint}</p>
      )}
    </div>
  )
}

export function TextInput({
  label,
  error,
  hint,
  ...rest
}: InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string
  hint?: string
}) {
  const id = useId()
  return (
    <Field label={label} error={error} hint={hint} htmlFor={id}>
      <input id={id} className={styles.input} aria-invalid={!!error} {...rest} />
    </Field>
  )
}

export function TextArea({
  label,
  error,
  hint,
  ...rest
}: TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string
  error?: string
  hint?: string
}) {
  const id = useId()
  return (
    <Field label={label} error={error} hint={hint} htmlFor={id}>
      <textarea
        id={id}
        className={`${styles.input} ${styles.textarea}`}
        aria-invalid={!!error}
        {...rest}
      />
    </Field>
  )
}

/* ---------- Quantity stepper ---------- */

export function QuantityStepper({
  value,
  onChange,
  min = 0,
  max,
  step = 1,
  label,
  invalid,
}: {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  label: string
  invalid?: boolean
}) {
  const clamp = (next: number) => {
    let result = Number.isFinite(next) ? next : min
    result = Math.max(min, result)
    if (max !== undefined) result = Math.min(max, result)
    return Math.round(result * 1000) / 1000
  }
  return (
    <div className={styles.stepper} data-invalid={invalid}>
      <button
        type="button"
        aria-label={`Decrease ${label}`}
        onClick={() => onChange(clamp(value - step))}
        disabled={value <= min}
      >
        <Minus size={18} />
      </button>
      <input
        inputMode="decimal"
        aria-label={label}
        value={Number.isFinite(value) ? String(value) : ''}
        onChange={(event) => {
          const parsed = Number(event.target.value.replace(',', '.'))
          onChange(event.target.value === '' ? min : clamp(parsed))
        }}
      />
      <button
        type="button"
        aria-label={`Increase ${label}`}
        onClick={() => onChange(clamp(value + step))}
        disabled={max !== undefined && value >= max}
      >
        <Plus size={18} />
      </button>
    </div>
  )
}

/* ---------- Floating action button ---------- */

export function Fab({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" className={styles.fab} onClick={onClick} aria-label={label}>
      <Plus size={28} strokeWidth={2.4} />
    </button>
  )
}

/* ---------- Empty / error / loading ---------- */

export function EmptyState({
  icon,
  title,
  text,
  action,
}: {
  icon: ReactNode
  title: string
  text?: string
  action?: ReactNode
}) {
  return (
    <div className={styles.empty}>
      <div className={styles.emptyIcon}>{icon}</div>
      <p className={styles.emptyTitle}>{title}</p>
      {text && <p className={styles.emptyText}>{text}</p>}
      {action}
    </div>
  )
}

export function SkeletonList({ rows = 5 }: { rows?: number }) {
  return (
    <div className={styles.skeletonList} role="status" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }, (_, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: identical placeholders that never reorder
        <div key={index} className={styles.skeletonRow}>
          <span className={styles.skeletonLine} style={{ width: '38%' }} />
          <span className={styles.skeletonLine} style={{ width: '72%' }} />
          <span className={styles.skeletonLine} style={{ width: '24%' }} />
        </div>
      ))}
    </div>
  )
}

/* ---------- Detail rows ---------- */

export function DetailList({ children }: { children: ReactNode }) {
  return <dl className={styles.details}>{children}</dl>
}

export function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={styles.detailRow}>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  )
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className={styles.sectionTitle}>
      <h2>{children}</h2>
      {action}
    </div>
  )
}
