import { type ReactNode, useEffect, useId, useState } from 'react'
import { currentWorkspaceId } from '../api/api'
import { useCompanies, useProjects, useSuppliers } from '../api/hooks'
import type { Company, Project, Supplier } from '../api/types'
import { CrystalBall, type IconComponent, VineDown } from '../icons'
import { readStored, writeStored } from '../utils/storage'
import { Option, OptionList, Sheet, useDisclosure } from './overlays'
import styles from './pickers.module.css'
import { Field, RadioOption } from './ui'

/* ---------- Select-like field that opens a sheet ---------- */

export function SelectField({
  label,
  value,
  placeholder,
  disabled,
  disabledText,
  error,
  onOpen,
}: {
  label: string
  value?: ReactNode
  placeholder: string
  disabled?: boolean
  disabledText?: string
  error?: string
  onOpen: () => void
}) {
  return (
    <Field label={label} error={error}>
      <button
        type="button"
        className={styles.select}
        onClick={onOpen}
        disabled={disabled}
        data-invalid={!!error}
        aria-label={label}
      >
        <span className={value ? styles.value : styles.placeholder}>
          {disabled && disabledText ? disabledText : value || placeholder}
        </span>
        <VineDown size={20} />
      </button>
    </Field>
  )
}

/* ---------- CrystalBall box ---------- */

export function SearchBox({
  value,
  onChange,
  placeholder,
}: {
  value: string
  onChange: (value: string) => void
  placeholder: string
}) {
  return (
    <div className={styles.search}>
      <CrystalBall size={18} />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
      />
    </div>
  )
}

export function useDebounced<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay)
    return () => window.clearTimeout(timer)
  }, [value, delay])
  return debounced
}

/** Server search starts at 3 characters, like the original app. */
export const effectiveSearch = (text: string) => (text.trim().length >= 3 ? text.trim() : '')

/* ---------- "Last used" memory ---------- */

const LAST_USED_LIMIT = 3

export function lastUsedKey(kind: string, scope = '') {
  return `rika-build:lastUsed.${kind}.${currentWorkspaceId()}${scope ? `.${scope}` : ''}`
}

export function readLastUsed(key: string): string[] {
  return readStored<string[]>(key, [])
}

export function rememberUsed(key: string, id: string) {
  const next = [id, ...readLastUsed(key).filter((existing) => existing !== id)].slice(
    0,
    LAST_USED_LIMIT,
  )
  writeStored(key, next)
}

/* ---------- Company ---------- */

export function CompanyPicker({
  value,
  onChange,
  error,
}: {
  value: string | null
  onChange: (company: Company) => void
  error?: string
}) {
  const sheet = useDisclosure()
  const { data: companies = [] } = useCompanies()
  const selected = companies.find((c) => c.id === value)
  return (
    <>
      <SelectField
        label="Guild"
        placeholder="Tap to select a guild"
        value={selected && `${selected.code} · ${selected.name}`}
        onOpen={sheet.open}
        error={error}
      />
      <Sheet open={sheet.isOpen} title="Select a guild" onClose={sheet.close}>
        <OptionList>
          {companies.map((company) => (
            <Option
              key={company.id}
              title={company.name}
              subtitle={company.code}
              selected={company.id === value}
              onSelect={() => {
                onChange(company)
                sheet.close()
              }}
            />
          ))}
        </OptionList>
      </Sheet>
    </>
  )
}

/* ---------- Project ---------- */

const projectLabel = (p: Project) => `${p.code} | ${p.name}`
const projectAddress = (p: Project) => [...p.address, p.postcode].filter(Boolean).join(', ')

export function ProjectPicker({
  companyId,
  value,
  onChange,
  error,
}: {
  companyId: string | null
  value: string | null
  onChange: (project: Project) => void
  error?: string
}) {
  const sheet = useDisclosure()
  const [text, setText] = useState('')
  const search = effectiveSearch(useDebounced(text))
  const { data: all = [], isLoading } = useProjects(companyId, '', !!companyId)
  const { data: results = [] } = useProjects(companyId, search, !!companyId && !!search)
  const recentKey = lastUsedKey('project', companyId ?? '')
  const recent = readLastUsed(recentKey)
    .map((id) => all.find((p) => p.id === id))
    .filter((p): p is Project => !!p)
  const selected = all.find((p) => p.id === value)

  const pick = (project: Project) => {
    rememberUsed(recentKey, project.id)
    onChange(project)
    setText('')
    sheet.close()
  }

  const render = (project: Project) => (
    <Option
      key={project.id}
      title={projectLabel(project)}
      subtitle={projectAddress(project)}
      selected={project.id === value}
      onSelect={() => pick(project)}
    />
  )

  return (
    <>
      <SelectField
        label="Quest"
        placeholder={isLoading ? 'Fetching quests...' : 'Tap to select a quest'}
        value={selected && projectLabel(selected)}
        disabled={!companyId}
        disabledText="Please select a guild first"
        onOpen={sheet.open}
        error={error}
      />
      <Sheet open={sheet.isOpen} title="Select a quest" onClose={sheet.close} height="tall">
        <SearchBox value={text} onChange={setText} placeholder="Search quests" />
        {search ? (
          <OptionList label="Results">
            {results.length ? results.map(render) : <NoMatches />}
          </OptionList>
        ) : (
          <>
            {recent.length > 0 && <OptionList label="Last used">{recent.map(render)}</OptionList>}
            <OptionList label="All">{all.map(render)}</OptionList>
          </>
        )}
      </Sheet>
    </>
  )
}

/* ---------- Supplier ---------- */

export function SupplierPicker({
  value,
  onChange,
  error,
}: {
  value: string | null
  onChange: (supplier: Supplier) => void
  error?: string
}) {
  const sheet = useDisclosure()
  const [text, setText] = useState('')
  const search = effectiveSearch(useDebounced(text))
  const { data: all = [], isLoading } = useSuppliers('')
  const { data: results = [] } = useSuppliers(search, !!search)
  const recentKey = lastUsedKey('supplier')
  const recent = readLastUsed(recentKey)
    .map((id) => all.find((s) => s.id === id))
    .filter((s): s is Supplier => !!s)
  const selected = all.find((s) => s.id === value)

  const pick = (supplier: Supplier) => {
    rememberUsed(recentKey, supplier.id)
    onChange(supplier)
    setText('')
    sheet.close()
  }

  const render = (supplier: Supplier) => (
    <Option
      key={supplier.id}
      title={supplier.name}
      subtitle={supplier.code}
      selected={supplier.id === value}
      onSelect={() => pick(supplier)}
    />
  )

  return (
    <>
      <SelectField
        label="Merchant"
        placeholder={isLoading ? 'Fetching merchants...' : 'Tap to select a merchant'}
        value={selected?.name}
        onOpen={sheet.open}
        error={error}
      />
      <Sheet open={sheet.isOpen} title="Select a merchant" onClose={sheet.close} height="tall">
        <SearchBox value={text} onChange={setText} placeholder="Search merchants" />
        {search ? (
          <OptionList label="Results">
            {results.length ? results.map(render) : <NoMatches />}
          </OptionList>
        ) : (
          <>
            {recent.length > 0 && <OptionList label="Last used">{recent.map(render)}</OptionList>}
            <OptionList label="All">{all.map(render)}</OptionList>
          </>
        )}
      </Sheet>
    </>
  )
}

export function NoMatches() {
  return <li className={styles.noMatches}>No matches found</li>
}

/* ---------- Two-option card toggle (Materials / Plant, Delivery / Return) ---------- */

export function CardToggle<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: { value: T; label: string; icon: IconComponent }[]
  onChange: (value: T) => void
}) {
  const name = useId()
  return (
    <Field label={label}>
      <div className={styles.cardToggle} role="radiogroup" aria-label={label}>
        {options.map(({ value: optionValue, label: optionLabel, icon: Icon }) => (
          <RadioOption
            key={optionValue}
            name={name}
            checked={optionValue === value}
            className={styles.toggleCard}
            onChange={() => onChange(optionValue)}
          >
            <Icon size={26} />
            <span>{optionLabel}</span>
          </RadioOption>
        ))}
      </div>
    </Field>
  )
}

/* ---------- Switch ---------- */

export function Switch({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <label className={styles.switchRow}>
      <span>{label}</span>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        aria-checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span className={styles.switchTrack} aria-hidden />
    </label>
  )
}
