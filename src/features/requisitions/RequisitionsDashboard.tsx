import { useNavigate } from 'react-router'
import type { RequisitionTab } from '../../api/api'
import { useCompanies, useRequisitionProjects, useRequisitions } from '../../api/hooks'
import type { RequisitionType } from '../../api/types'
import { useDisclosure } from '../../components/overlays'
import { Page } from '../../components/Page'
import { Button, EmptyState, Fab, SkeletonList, Tabs } from '../../components/ui'
import { CrystalBallX, Scroll } from '../../icons'
import {
  activeFilterCount,
  FilterButton,
  type FilterSection,
  FilterSheet,
  SortBar,
  useListParams,
} from '../shared/ListControls'
import { derivedStatusLabel, itemStatusLabel, typeLabel } from '../shared/labels'
import { RequisitionCard } from './RequisitionCard'
import styles from './requisitions.module.css'

const tabs: { value: RequisitionTab; label: string }[] = [
  { value: 'All', label: 'All' },
  { value: 'Draft', label: derivedStatusLabel.Draft },
  { value: 'Ordered', label: itemStatusLabel.Ordered },
  { value: 'Approved', label: itemStatusLabel.Approved },
  { value: 'Pending', label: itemStatusLabel.Pending },
  { value: 'Rejected', label: itemStatusLabel.Rejected },
]

const defaults = {
  tab: 'All',
  sortBy: 'created',
  order: 'desc',
  type: 'All',
  companies: [] as string[],
  projects: [] as string[],
}

export function RequisitionsDashboard() {
  const navigate = useNavigate()
  const filterSheet = useDisclosure()
  const [params, setParams] = useListParams(defaults)
  const { data: companies = [] } = useCompanies()
  const { data: projects = [] } = useRequisitionProjects()

  const query = {
    tab: params.tab as RequisitionTab,
    sortBy: params.sortBy as 'created' | 'required',
    order: params.order as 'asc' | 'desc',
    type: params.type as RequisitionType | 'All',
    companyIds: params.companies,
    projectIds: params.projects,
  }
  const { data, isLoading, isError, refetch } = useRequisitions(query)

  const sections: FilterSection[] = [
    {
      key: 'type',
      label: 'Type',
      kind: 'single',
      allValue: 'All',
      options: [
        { value: 'All', label: 'All' },
        { value: 'Material', label: typeLabel.Material },
        { value: 'Plant', label: typeLabel.Plant },
      ],
    },
    {
      key: 'companies',
      label: 'Guild',
      kind: 'multi',
      options: companies.map((c) => ({ value: c.id, label: c.name, subtitle: c.code })),
    },
    {
      key: 'projects',
      label: 'Quest',
      kind: 'multi',
      options: projects.map((p) => ({ value: p.id, label: `${p.code} | ${p.name}` })),
    },
  ]
  const filterValues = { type: params.type, companies: params.companies, projects: params.projects }

  return (
    <Page
      title="Wish scrolls"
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
            label="Wish scroll status"
            value={query.tab}
            options={tabs}
            onChange={(tab) => setParams({ tab })}
          />
          <SortBar
            sortBy={query.sortBy}
            options={[
              { value: 'created', label: 'Date created' },
              { value: 'required', label: 'Required date (arrival/summon)' },
            ]}
            order={query.order}
            onSortBy={(sortBy) => setParams({ sortBy })}
            onToggleOrder={() => setParams({ order: query.order === 'asc' ? 'desc' : 'asc' })}
          />
        </>
      }
      overlay={<Fab label="New requisition" onClick={() => navigate('/requisitions/new')} />}
    >
      {isLoading ? (
        <SkeletonList />
      ) : isError ? (
        <EmptyState
          icon={<Scroll size={28} />}
          title="Error loading data"
          text="Check your connection and try again."
          action={<Button onClick={() => refetch()}>Try again</Button>}
        />
      ) : data && data.length > 0 ? (
        <ul className={styles.list}>
          {data.map((requisition) => (
            <RequisitionCard
              key={requisition.id}
              requisition={requisition}
              onOpen={() =>
                navigate(
                  requisition.isDraft
                    ? `/requisitions/draft/${requisition.id}`
                    : `/requisitions/${requisition.id}`,
                )
              }
            />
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
            type: values.type as string,
            companies: values.companies as string[],
            projects: values.projects as string[],
          })
        }
      />
    </Page>
  )
}
