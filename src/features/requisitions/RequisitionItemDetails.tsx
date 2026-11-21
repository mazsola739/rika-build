import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router'
import { useRequisition } from '../../api/hooks'
import { useNotify } from '../../components/overlays'
import { Page } from '../../components/Page'
import { DetailList, DetailRow, Pill, SkeletonList } from '../../components/ui'
import { WarningRune } from '../../icons'
import { formatLong } from '../../utils/date'
import { itemStatusLabel } from '../shared/labels'
import { itemStatusTone } from './RequisitionCard'
import styles from './requisitions.module.css'

export function RequisitionItemDetails() {
  const { id, itemId } = useParams()
  const navigate = useNavigate()
  const notify = useNotify()
  const { data: requisition, isError } = useRequisition(id)
  const item = requisition?.items.find((entry) => entry.id === itemId)
  const parent = `/requisitions/${id}`

  useEffect(() => {
    if (isError || (requisition && !item)) {
      notify('Ware not found', 'error')
      navigate(parent, { replace: true })
    }
  }, [isError, requisition, item, navigate, notify, parent])

  return (
    <Page title="Ware details" backTo={parent}>
      {!item || !requisition ? (
        <SkeletonList rows={3} />
      ) : (
        <>
          <div className={styles.panel}>
            <div className={styles.panelHeader}>
              <h2>{item.description}</h2>
              <Pill tone={itemStatusTone[item.status]}>{itemStatusLabel[item.status]}</Pill>
            </div>
            <DetailList>
              <DetailRow label="Ware code">{item.itemCode}</DetailRow>
              <DetailRow label="Further info">{item.info ?? 'N/A'}</DetailRow>
              <DetailRow label="Ware units">{item.unit}</DetailRow>
              <DetailRow label="Ware quantity">{item.qty}</DetailRow>
              {requisition.type === 'Plant' && (
                <>
                  <DetailRow label="Summoned">{formatLong(item.onHireDate)}</DetailRow>
                  <DetailRow label="Released">
                    {item.offHireDate ? formatLong(item.offHireDate) : 'Unknown'}
                  </DetailRow>
                </>
              )}
              <DetailRow label="Pact number">{item.orderNumber ?? 'N/A'}</DetailRow>
            </DetailList>
          </div>
          {item.rejectionReason && (
            <div className={styles.notice} role="note">
              <WarningRune size={18} />
              <span>
                <strong>Rejected:</strong> {item.rejectionReason}
              </span>
            </div>
          )}
        </>
      )}
    </Page>
  )
}
