import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { Option, OptionList, Sheet, useDisclosure } from '../../components/overlays'
import { Button } from '../../components/ui'
import { FeatherArrowDown, FeatherArrowUp, StarSliders, VineDown, VineRight } from '../../icons'
import styles from './ListControls.module.css'

/* ---------- URL-backed list state (survives going into details and back) ---------- */

export function useListParams<T extends Record<string, string | string[]>>(defaults: T) {
  const [params, setParams] = useSearchParams()

  const values = Object.fromEntries(
    Object.entries(defaults).map(([key, fallback]) => {
      if (Array.isArray(fallback)) {
        const raw = params.get(key)
        return [key, raw ? raw.split(',').filter(Boolean) : fallback]
      }
      return [key, params.get(key) ?? fallback]
    }),
  ) as T

  const update = (patch: Partial<T>) => {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(patch)) {
      const fallback = defaults[key]
      const serialised = Array.isArray(value) ? value.join(',') : (value as string)
      const fallbackSerialised = Array.isArray(fallback) ? fallback.join(',') : fallback
      if (serialised === fallbackSerialised) next.delete(key)
      else next.set(key, serialised)
    }
    setParams(next, { replace: true })
  }

  return [values, update] as const
}

/* ---------- Sort bar ---------- */

export function SortBar<T extends string>({
  sortBy,
  options,
  order,
  onSortBy,
  onToggleOrder,
}: {
  sortBy: T
  options: { value: T; label: string }[]
  order: 'asc' | 'desc'
  onSortBy: (value: T) => void
  onToggleOrder: () => void
}) {
  const sheet = useDisclosure()
  const current = options.find((option) => option.value === sortBy)
  return (
    <div className={styles.sortBar}>
      <button type="button" className={styles.sortButton} onClick={sheet.open} aria-label="Sort by">
        {current?.label}
        <VineDown size={16} />
      </button>
      <button
        type="button"
        className={styles.orderButton}
        onClick={onToggleOrder}
        aria-label={
          order === 'asc' ? 'Ascending, tap for descending' : 'Descending, tap for ascending'
        }
      >
        {order === 'asc' ? <FeatherArrowUp size={18} /> : <FeatherArrowDown size={18} />}
      </button>
      <Sheet open={sheet.isOpen} title="Sort by" onClose={sheet.close}>
        <OptionList>
          {options.map((option) => (
            <Option
              key={option.value}
              title={option.label}
              selected={option.value === sortBy}
              onSelect={() => {
                onSortBy(option.value)
                sheet.close()
              }}
            />
          ))}
        </OptionList>
      </Sheet>
    </div>
  )
}

/* ---------- Filter sheet with drill-down panes ---------- */

export interface FilterOption {
  value: string
  label: string
  subtitle?: string
}

export interface FilterSection {
  key: string
  label: string
  kind: 'single' | 'multi'
  options: FilterOption[]
  /** For single sections: the value that means "no filter". */
  allValue?: string
}

export type FilterValues = Record<string, string | string[]>

export function activeFilterCount(sections: FilterSection[], values: FilterValues): number {
  return sections.reduce((count, section) => {
    const value = values[section.key]
    if (section.kind === 'multi') return count + ((value as string[]).length > 0 ? 1 : 0)
    return count + (value !== section.allValue ? 1 : 0)
  }, 0)
}

export function FilterButton({ count, onClick }: { count: number; onClick: () => void }) {
  return (
    <button
      type="button"
      className={styles.filterButton}
      onClick={onClick}
      aria-label={count ? `Filters, ${count} active` : 'Filters'}
    >
      <StarSliders size={22} />
      {count > 0 && <span className={styles.badge}>{count}</span>}
    </button>
  )
}

export function FilterSheet({
  open,
  onClose,
  sections,
  values,
  onApply,
}: {
  open: boolean
  onClose: () => void
  sections: FilterSection[]
  values: FilterValues
  onApply: (values: FilterValues) => void
}) {
  const [draft, setDraft] = useState(values)
  const [pane, setPane] = useState<string | null>(null)

  // Start from the applied values each time the sheet opens.
  const [wasOpen, setWasOpen] = useState(open)
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) {
      setDraft(values)
      setPane(null)
    }
  }

  const emptyValue = (s: FilterSection) => (s.kind === 'multi' ? [] : (s.allValue ?? ''))
  const reset = (): FilterValues =>
    Object.fromEntries(sections.map((section) => [section.key, emptyValue(section)]))

  const section = sections.find((s) => s.key === pane)

  const summary = (s: FilterSection) => {
    const value = draft[s.key]
    if (s.kind === 'multi') {
      const count = (value as string[]).length
      return count ? <span className={styles.countBadge}>{count}</span> : 'All'
    }
    return s.options.find((o) => o.value === value)?.label ?? 'All'
  }

  return (
    <Sheet
      open={open}
      title={section ? section.label : 'Filters'}
      onClose={onClose}
      onBack={section ? () => setPane(null) : undefined}
      height="tall"
      headerAction={
        <button
          type="button"
          className={styles.resetButton}
          onClick={() =>
            section ? setDraft({ ...draft, [section.key]: emptyValue(section) }) : setDraft(reset())
          }
        >
          {section ? 'Reset' : 'Reset all'}
        </button>
      }
    >
      <div className={styles.filterBody}>
        {section ? (
          <OptionList>
            {section.options.map((option) => {
              const value = draft[section.key]
              const selected =
                section.kind === 'multi'
                  ? (value as string[]).includes(option.value)
                  : value === option.value
              return (
                <Option
                  key={option.value}
                  title={option.label}
                  subtitle={option.subtitle}
                  selected={selected}
                  onSelect={() => {
                    if (section.kind === 'multi') {
                      const list = value as string[]
                      setDraft({
                        ...draft,
                        [section.key]: selected
                          ? list.filter((v) => v !== option.value)
                          : [...list, option.value],
                      })
                    } else {
                      setDraft({ ...draft, [section.key]: option.value })
                      setPane(null)
                    }
                  }}
                />
              )
            })}
          </OptionList>
        ) : (
          <OptionList>
            {sections.map((s) => (
              <Option
                key={s.key}
                title={s.label}
                onSelect={() => setPane(s.key)}
                trailing={
                  <span className={styles.rowValue}>
                    {summary(s)}
                    <VineRight size={18} />
                  </span>
                }
              />
            ))}
          </OptionList>
        )}
      </div>
      <div className={styles.filterFooter}>
        <Button
          block
          onClick={() => {
            onApply(draft)
            onClose()
          }}
        >
          Apply
        </Button>
      </div>
    </Sheet>
  )
}
