import { useEffect, useState } from 'react'
import { useCatalog, useCategories } from '../../api/hooks'
import type { CatalogItem, ItemCategory } from '../../api/types'
import { Option, OptionList, Sheet } from '../../components/overlays'
import {
  effectiveSearch,
  lastUsedKey,
  NoMatches,
  readLastUsed,
  rememberUsed,
  SearchBox,
  useDebounced,
} from '../../components/pickers'
import { VineRight } from '../../icons'
import styles from './requisitions.module.css'

/** Bottom sheet for choosing catalogue items: search, last used and a category drill-down. */
export function ItemPicker({
  open,
  onClose,
  selectedCodes,
  onPick,
}: {
  open: boolean
  onClose: () => void
  selectedCodes: string[]
  onPick: (item: CatalogItem) => void
}) {
  const [text, setText] = useState('')
  const search = effectiveSearch(useDebounced(text))
  const [trail, setTrail] = useState<ItemCategory[]>([])
  const [showAll, setShowAll] = useState(false)

  useEffect(() => {
    if (open) {
      setText('')
      setTrail([])
      setShowAll(false)
    }
  }, [open])

  const current = trail[trail.length - 1] ?? null
  const { data: categories = [] } = useCategories(current?.key ?? null, open && !showAll)
  const browsing = !!current || showAll
  const { data: items = [] } = useCatalog(
    showAll ? null : (current?.key ?? null),
    search,
    open && (browsing || !!search),
  )
  const { data: everything = [] } = useCatalog(null, '', open)

  const recentKey = lastUsedKey('item')
  const recent = readLastUsed(recentKey)
    .map((code) => everything.find((item) => item.code === code))
    .filter((item): item is CatalogItem => !!item)

  const pick = (item: CatalogItem) => {
    rememberUsed(recentKey, item.code)
    onPick(item)
    onClose()
  }

  const renderItem = (item: CatalogItem) => {
    const taken = selectedCodes.includes(item.code)
    return (
      <Option
        key={item.code}
        title={item.description}
        subtitle={
          <>
            {item.info ?? item.code}
            {taken && (
              <span className={styles.pickerHint}>
                Already selected - update quantity on requisition screen
              </span>
            )}
          </>
        }
        disabled={taken}
        trailing={<span className={styles.unit}>{item.unit}</span>}
        onSelect={() => pick(item)}
      />
    )
  }

  const goBack = () => {
    if (showAll) setShowAll(false)
    else setTrail(trail.slice(0, -1))
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={showAll ? 'All wares' : (current?.name ?? 'Choose a ware')}
      onBack={browsing && !search ? goBack : undefined}
      height="tall"
    >
      <SearchBox value={text} onChange={setText} placeholder="Search all wares" />
      {search ? (
        <OptionList label="Results">
          {items.length ? items.map(renderItem) : <NoMatches />}
        </OptionList>
      ) : (
        <>
          {!browsing && recent.length > 0 && (
            <OptionList label="Last used">{recent.map(renderItem)}</OptionList>
          )}
          {!showAll && categories.length > 0 && (
            <OptionList label="Categories">
              {!current && (
                <Option
                  title="View all wares"
                  onSelect={() => setShowAll(true)}
                  trailing={<VineRight size={18} />}
                />
              )}
              {categories.map((category) => (
                <Option
                  key={category.key}
                  title={category.name}
                  onSelect={() => setTrail([...trail, category])}
                  trailing={<VineRight size={18} />}
                />
              ))}
            </OptionList>
          )}
          {browsing && (
            <OptionList label="Wares">
              {items.length ? items.map(renderItem) : <NoMatches />}
            </OptionList>
          )}
        </>
      )}
    </Sheet>
  )
}
