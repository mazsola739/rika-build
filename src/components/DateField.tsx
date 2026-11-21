import { type KeyboardEvent, useEffect, useId, useRef, useState } from 'react'
import { StarCalendar, VineLeft, VineRight } from '../icons'

import {
  addDays,
  formatDay,
  formatDayLong,
  formatMonth,
  fromIsoDate,
  today,
  toIsoDate,
} from '../utils/date'
import styles from './DateField.module.css'
import { Sheet } from './overlays'
import pickerStyles from './pickers.module.css'
import { Button, Field } from './ui'

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

const firstOfMonth = (iso: string) => `${iso.slice(0, 7)}-01`

/** The same day `months` months later, moved back to the month's last day when it has fewer days. */
function shiftMonths(iso: string, months: number): string {
  const date = fromIsoDate(iso)
  const target = new Date(date.getFullYear(), date.getMonth() + months, 1)
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate()
  target.setDate(Math.min(date.getDate(), lastDay))
  return toIsoDate(target)
}

const inRange = (iso: string, min?: string, max?: string) =>
  (!min || iso >= min) && (!max || iso <= max)

const clamp = (iso: string, min?: string, max?: string) => {
  if (min && iso < min) return min
  if (max && iso > max) return max
  return iso
}

/**
 * Date field with its own English calendar, so the app never shows the browser's date input
 * in the computer's language. Values are ISO dates ("1426-11-21") or null.
 */
export function DateField({
  label,
  value,
  onChange,
  min,
  max,
  error,
  placeholder = 'Pick a date',
}: {
  label: string
  value: string | null
  onChange: (value: string | null) => void
  min?: string
  max?: string
  error?: string
  placeholder?: string
}) {
  const id = useId()
  const [open, setOpen] = useState(false)
  // A new key on every opening starts the calendar on the current value again.
  const [opened, setOpened] = useState(0)

  const pick = (next: string | null) => {
    onChange(next)
    setOpen(false)
  }

  return (
    <Field label={label} error={error} htmlFor={id}>
      <button
        id={id}
        type="button"
        className={pickerStyles.select}
        data-invalid={!!error}
        aria-haspopup="dialog"
        aria-label={`${label}: ${value ? formatDayLong(value) : 'not set'}`}
        onClick={() => {
          setOpened((count) => count + 1)
          setOpen(true)
        }}
      >
        <span className={value ? pickerStyles.value : pickerStyles.placeholder}>
          {value ? formatDay(value) : placeholder}
        </span>
        <StarCalendar size={20} aria-hidden />
      </button>
      <Sheet open={open} title={label} onClose={() => setOpen(false)}>
        <Calendar key={opened} value={value} min={min} max={max} onPick={pick} />
      </Sheet>
    </Field>
  )
}

function Calendar({
  value,
  min,
  max,
  onPick,
}: {
  value: string | null
  min?: string
  max?: string
  onPick: (value: string | null) => void
}) {
  const todayIso = today()
  const [focus, setFocus] = useState(() => clamp(value ?? todayIso, min, max))
  const daysRef = useRef<HTMLDivElement>(null)
  const keyboardMove = useRef(false)

  // Keyboard moves take the focus along to the new day, also across months.
  useEffect(() => {
    if (!keyboardMove.current) return
    keyboardMove.current = false
    daysRef.current?.querySelector<HTMLElement>(`[data-iso="${focus}"]`)?.focus()
  }, [focus])

  const month = firstOfMonth(focus)
  const first = fromIsoDate(month)
  const offset = (first.getDay() + 6) % 7
  const count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  const days = Array.from({ length: count }, (_, index) => addDays(month, index))
  const prevDisabled = !!min && addDays(month, -1) < min
  const nextDisabled = !!max && shiftMonths(month, 1) > max

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const weekday = (fromIsoDate(focus).getDay() + 6) % 7
    const targets: Record<string, string> = {
      ArrowLeft: addDays(focus, -1),
      ArrowRight: addDays(focus, 1),
      ArrowUp: addDays(focus, -7),
      ArrowDown: addDays(focus, 7),
      Home: addDays(focus, -weekday),
      End: addDays(focus, 6 - weekday),
      PageUp: shiftMonths(focus, -1),
      PageDown: shiftMonths(focus, 1),
    }
    const target = targets[event.key]
    if (!target) return
    event.preventDefault()
    keyboardMove.current = true
    setFocus(clamp(target, min, max))
  }

  return (
    <div className={styles.calendar}>
      <div className={styles.head}>
        <button
          type="button"
          className={styles.nav}
          aria-label="Previous month"
          disabled={prevDisabled}
          onClick={() => setFocus(clamp(shiftMonths(focus, -1), min, max))}
        >
          <VineLeft size={22} />
        </button>
        <h3 aria-live="polite">{formatMonth(month)}</h3>
        <button
          type="button"
          className={styles.nav}
          aria-label="Next month"
          disabled={nextDisabled}
          onClick={() => setFocus(clamp(shiftMonths(focus, 1), min, max))}
        >
          <VineRight size={22} />
        </button>
      </div>
      <div className={styles.weekdays} aria-hidden>
        {WEEKDAYS.map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>
      <div ref={daysRef} className={styles.days}>
        {offset > 0 && <span style={{ gridColumn: `span ${offset}` }} aria-hidden />}
        {days.map((iso) => (
          <button
            key={iso}
            type="button"
            className={styles.day}
            data-iso={iso}
            tabIndex={iso === focus ? 0 : -1}
            aria-label={formatDayLong(iso)}
            aria-pressed={iso === value}
            aria-current={iso === todayIso ? 'date' : undefined}
            disabled={!inRange(iso, min, max)}
            onClick={() => onPick(iso)}
            onKeyDown={onKeyDown}
          >
            {Number(iso.slice(8))}
          </button>
        ))}
      </div>
      <div className={styles.actions}>
        <Button variant="ghost" onClick={() => onPick(null)}>
          Clear
        </Button>
        {inRange(todayIso, min, max) && (
          <Button variant="secondary" onClick={() => onPick(todayIso)}>
            Today
          </Button>
        )}
      </div>
    </div>
  )
}
