import { useNavigate } from 'react-router'
import type { GrnTab } from '../../api/api'
import { useGrnFilterOptions, useGrns } from '../../api/hooks'
import type { GrnMethod } from '../../api/types'
import { useDisclosure } from '../../components/overlays'
import { Page } from '../../components/Page'
import { Button, EmptyState, Fab, Pill, SkeletonList, Tabs } from '../../components/ui'
import { CoveredWagon, CrystalBallX } from '../../icons'
import { formatShort } from '../../utils/date'
import {
  activeFilterCount,
  FilterButton,
  type FilterSection,
  FilterSheet,
  SortBar,
  useListParams,
} from '../shared/ListControls'
import { methodLabel, typeLabel } from '../shared/labels'
import { CartsOnTheWay } from './CartsOnTheWay'
import styles from './grn.module.css'

const defaults = {
  tab: 'Open',
  sortBy: 'created',
  order: 'desc',
  method: 'All',
  suppliers: [] as string[],
  projects: [] as string[],
}

export function GrnDashboard() {
  const navigate = useNavigate()
  const filterSheet = useDisclosure()
  const [params, setParams] = useListParams(defaults)
  const { data: options } = useGrnFilterOptions()

  const query = {
    tab: params.tab as GrnTab,
    sortBy: params.sortBy as 'created' | 'delivery',
    order: params.order as 'asc' | 'desc',
    method: params.method as GrnMethod | 'All',
    supplierIds: params.suppliers,
    projectIds: params.projects,
  }
  const { data, isLoading, isError, refetch } = useGrns(query)

  const sections: FilterSection[] = [
    {
      key: 'method',
      label: 'Type',
      kind: 'single',
      allValue: 'All',
      options: [
        { value: 'All', label: 'All' },
        { value: 'Delivery', label: methodLabel.Delivery },
        { value: 'Return', label: methodLabel.Return },
      ],
    },
    {
      key: 'suppliers',
      label: 'Merchant',
      kind: 'multi',
      options: (options?.suppliers ?? []).map((s) => ({
        value: s.id,
        label: s.name,
        subtitle: s.code,
      })),
    },
    {
      key: 'projects',
      label: 'Quest',
      kind: 'multi',
      options: (options?.projects ?? []).map((p) => ({
        value: p.id,
        label: `${p.code} | ${p.name}`,
      })),
    },
  ]
  const filterValues = {
    method: params.method,
    suppliers: params.suppliers,
    projects: params.projects,
  }

  return (
    <Page
      title="Cart arrivals"
      nav="menu"
      actions={
        <FilterButton
          count={activeFilterCount(sections, filterValues)}
          onClick={filterSheet.open}
        />
      }
      subheader={
        <>
          <Tabs
            label="Cart arrival state"
            value={query.tab}
            options={[
              { value: 'Open', label: 'Open' },
              { value: 'Submitted', label: 'Sealed' },
            ]}
            onChange={(tab) => setParams({ tab })}
          />
          <SortBar
            sortBy={query.sortBy}
            options={[
              { value: 'created', label: 'Date created' },
              { value: 'delivery', label: 'Arrival date' },
            ]}
            order={query.order}
            onSortBy={(sortBy) => setParams({ sortBy })}
            onToggleOrder={() => setParams({ order: query.order === 'asc' ? 'desc' : 'asc' })}
          />
        </>
      }
      overlay={<Fab label="New GRN" onClick={() => navigate('/grn/search')} />}
    >
      {query.tab === 'Open' && query.method !== 'Return' && (
        <CartsOnTheWay supplierIds={query.supplierIds} projectIds={query.projectIds} />
      )}
      {isLoading ? (
        <SkeletonList />
      ) : isError ? (
        <EmptyState
          icon={<CoveredWagon size={28} />}
          title="Error loading data"
          action={<Button onClick={() => refetch()}>Try again</Button>}
        />
      ) : data && data.length > 0 ? (
        <ul className={styles.list}>
          {data.map((grn) => (
            <li key={grn.id}>
              <button
                type="button"
                className={styles.row}
                onClick={() => navigate(grn.isDraft ? `/grn/draft/${grn.id}` : `/grn/${grn.id}`)}
              >
                <div className={styles.rowTop}>
                  <span className={styles.rowDate}>{formatShort(grn.deliveryDate)}</span>
                  <span className={styles.pills}>
                    <Pill outline>{typeLabel.Material}</Pill>
                    <Pill tone={grn.method === 'Delivery' ? 'primary' : 'accent'}>
                      {methodLabel[grn.method]}
                    </Pill>
                  </span>
                </div>
                <span className={styles.supplier}>{grn.supplier.name}</span>
                <span className={styles.rowTitle}>
                  {grn.project.code} | {grn.project.name}
                </span>
                <span className={styles.rowMeta}>
                  {[...grn.project.address, grn.project.postcode].join(', ')}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={<CrystalBallX size={28} />}
          title="No matches found"
          text="Try another tab or filter."
        />
      )}
      <div style={{ height: 96 }} />
      <FilterSheet
        open={filterSheet.isOpen}
        onClose={filterSheet.close}
        sections={sections}
        values={filterValues}
        onApply={(values) =>
          setParams({
            method: values.method as string,
            suppliers: values.suppliers as string[],
            projects: values.projects as string[],
          })
        }
      />
    </Page>
  )
}
