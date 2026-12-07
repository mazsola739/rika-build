import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useHireGolem, useRequisition } from '../../api/hooks'
import { canOrderItem, hireState, nextHireAction } from '../../api/logic'
import { useNotify } from '../../components/overlays'
import { Page } from '../../components/Page'
import { Button, DetailList, DetailRow, Pill, SkeletonList } from '../../components/ui'
import { Golem, WarningRune } from '../../icons'
import { formatLong } from '../../utils/date'
import { hireStateLabel, itemStatusLabel } from '../shared/labels'
import { GolemRitual } from './GolemRitual'
import { itemStatusTone } from './RequisitionCard'
import styles from './requisitions.module.css'

const prefersReducedMotion = () =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

export function RequisitionItemDetails() {
  const { id, itemId } = useParams()
  const navigate = useNavigate()
  const notify = useNotify()
  const { data: requisition, isError } = useRequisition(id)
  const hire = useHireGolem()
  const item = requisition?.items.find((entry) => entry.id === itemId)
  const parent = `/requisitions/${id}`

  // The ritual plays while the change is saved; the toast waits until both are over.
  const [ritual, setRitual] = useState<'summon' | 'release' | null>(null)
  const pending = useRef({ ritualOver: true, message: null as string | null })

  useEffect(() => {
    if (isError || (requisition && !item)) {
      notify('Ware not found', 'error')
      navigate(parent, { replace: true })
    }
  }, [isError, requisition, item, navigate, notify, parent])

  const action = requisition && item ? nextHireAction(requisition.type, item) : null

  const onHire = () => {
    if (!action || !id || !item) return
    const animate = !prefersReducedMotion()
    pending.current = { ritualOver: !animate, message: null }
    if (animate) setRitual(action)
    const message =
      action === 'summon'
        ? `${item.description} has arrived and is ready to work`
        : `${item.description} has gone home to rest`
    hire.mutate(
      { requisitionId: id, itemId: item.id, action },
      {
        onSuccess: () => {
          if (pending.current.ritualOver) notify(message, 'success')
          else pending.current.message = message
        },
        onError: (error) => {
          setRitual(null)
          notify(error.message, 'error')
        },
      },
    )
  }

  const onRitualDone = () => {
    setRitual(null)
    pending.current.ritualOver = true
    if (pending.current.message) notify(pending.current.message, 'success')
  }

  let footer = null
  if (requisition && item) {
    if (action)
      footer = (
        <Button block onClick={onHire} disabled={hire.isPending}>
          <Golem size={22} />
          {action === 'summon' ? 'Summon the golem' : 'Release the golem'}
        </Button>
      )
    else if (canOrderItem(item))
      footer = (
        <Button block onClick={() => navigate(`${parent}/order?items=${item.id}`)}>
          Order this ware
        </Button>
      )
  }

  const hireDate = item?.releasedOn ?? item?.summonedOn

  return (
    <Page title="Ware details" backTo={parent} footer={footer}>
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
                  {item.status === 'Ordered' && (
                    <DetailRow label="On the quest">
                      <Pill tone={hireState(item) === 'Summoned' ? 'accent' : 'neutral'}>
                        {hireStateLabel[hireState(item)]}
                      </Pill>
                      {hireDate && (
                        <span className={styles.address}>since {formatLong(hireDate)}</span>
                      )}
                    </DetailRow>
                  )}
                </>
              )}
              <DetailRow label="Pact number">
                {item.orderNumber ? (
                  <Link
                    className={styles.link}
                    to={`/grn/orders/${item.orderNumber}?method=Delivery`}
                    aria-label={`Pact ${item.orderNumber}: follow its cart`}
                  >
                    {item.orderNumber}
                  </Link>
                ) : (
                  'N/A'
                )}
              </DetailRow>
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
      {ritual && item && (
        <GolemRitual mode={ritual} name={item.description} onDone={onRitualDone} />
      )}
    </Page>
  )
}
