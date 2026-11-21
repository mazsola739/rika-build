import type { RequisitionView } from '../../api/api'
import { countStatuses, type DerivedStatus, deriveStatus } from '../../api/logic'
import type { ItemStatus } from '../../api/types'
import { Pill, type Tone } from '../../components/ui'
import { formatShort } from '../../utils/date'
import { derivedStatusLabel, itemStatusLabel, typeLabel } from '../shared/labels'
import styles from './requisitions.module.css'

export const itemStatusTone: Record<ItemStatus, Tone> = {
  Pending: 'info',
  Approved: 'success',
  Quoted: 'success',
  Ordered: 'warning',
  Rejected: 'danger',
}

export const derivedStatusTone: Record<DerivedStatus, Tone> = {
  Draft: 'neutral',
  Submitted: 'info',
  Rejected: 'danger',
  Approved: 'success',
  Finished: 'primary',
  'In progress': 'warning',
}

export function StatusSummary({ requisition }: { requisition: RequisitionView }) {
  if (requisition.isDraft) return <Pill tone="neutral">{derivedStatusLabel.Draft}</Pill>
  const c = countStatuses(requisition)
  const approved = c.Approved + c.Quoted
  return (
    <>
      {approved > 0 && (
        <Pill tone="success">
          {itemStatusLabel.Approved}: {approved}
        </Pill>
      )}
      {c.Ordered > 0 && (
        <Pill tone="warning">
          {itemStatusLabel.Ordered}: {c.Ordered}
        </Pill>
      )}
      {c.Pending > 0 && (
        <Pill tone="info">
          {itemStatusLabel.Pending}: {c.Pending}
        </Pill>
      )}
      {c.Rejected > 0 && (
        <Pill tone="danger">
          {itemStatusLabel.Rejected}: {c.Rejected}
        </Pill>
      )}
    </>
  )
}

export function RequisitionCard({
  requisition,
  onOpen,
}: {
  requisition: RequisitionView
  onOpen: () => void
}) {
  return (
    <li>
      <button
        type="button"
        className={styles.row}
        onClick={onOpen}
        aria-label={`${requisition.number}, ${requisition.project.name}, ${derivedStatusLabel[deriveStatus(requisition)]}`}
      >
        <div className={styles.rowLeft}>
          <span className={styles.rowDate}>{formatShort(requisition.createdDate)}</span>
          <Pill outline>{typeLabel[requisition.type]}</Pill>
        </div>
        <div className={styles.rowMain}>
          <span className={styles.rowTitle}>
            {requisition.company.code} {requisition.project.name}
          </span>
          <span className={styles.rowMeta}>{requisition.number}</span>
          <span className={styles.pills}>
            <StatusSummary requisition={requisition} />
          </span>
        </div>
      </button>
    </li>
  )
}
