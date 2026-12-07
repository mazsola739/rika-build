import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router'
import { useDeleteRequisition, useRequisition } from '../../api/hooks'
import { canDeleteRequisition, canOrderItem, deriveStatus, hireState } from '../../api/logic'
import {
  ActionSheet,
  BusyScreen,
  useConfirm,
  useDisclosure,
  useNotify,
} from '../../components/overlays'
import { HeaderAction, Page } from '../../components/Page'
import {
  Button,
  DetailList,
  DetailRow,
  Pill,
  SectionTitle,
  SkeletonList,
} from '../../components/ui'
import { ThreeStars, VineRight } from '../../icons'
import { formatLong } from '../../utils/date'
import { derivedStatusLabel, hireStateLabel, itemStatusLabel, typeLabel } from '../shared/labels'
import { derivedStatusTone, itemStatusTone } from './RequisitionCard'
import styles from './requisitions.module.css'

export function RequisitionDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const notify = useNotify()
  const confirm = useConfirm()
  const menu = useDisclosure()
  const { data: requisition, isError } = useRequisition(id)
  const remove = useDeleteRequisition()

  useEffect(() => {
    if (isError) {
      notify('Wish scroll not found', 'error')
      navigate('/requisitions', { replace: true })
    }
  }, [isError, navigate, notify])

  useEffect(() => {
    if (requisition?.isDraft) navigate(`/requisitions/draft/${requisition.id}`, { replace: true })
  }, [requisition, navigate])

  if (!requisition) {
    return (
      <Page title="Detailed view" backTo="/requisitions">
        <SkeletonList rows={4} />
      </Page>
    )
  }

  const status = deriveStatus(requisition)
  const blessedCount = requisition.items.filter(canOrderItem).length
  const { project } = requisition
  const address = [...project.address, project.postcode].filter(Boolean).join(', ')

  const onDelete = async () => {
    const ok = await confirm({
      title: 'Delete the wish scroll',
      body: 'Are you sure you want to do this?',
      tone: 'danger',
    })
    if (!ok) return
    remove.mutate(requisition.id, {
      onSuccess: () => {
        notify('The wish scroll has been deleted', 'success')
        navigate('/requisitions', { replace: true })
      },
      onError: (error) => notify(error.message, 'error'),
    })
  }

  return (
    <Page
      title="Detailed view"
      backTo="/requisitions"
      actions={
        canDeleteRequisition(requisition) && (
          <HeaderAction label="More actions" onClick={menu.open}>
            <ThreeStars size={24} />
          </HeaderAction>
        )
      }
      footer={
        blessedCount > 0 && (
          <Button block onClick={() => navigate(`/requisitions/${requisition.id}/order`)}>
            Order from a merchant
          </Button>
        )
      }
    >
      <div className={styles.panel}>
        <div className={styles.panelHeader}>
          <h2>{requisition.company.name}</h2>
          <Pill outline>{typeLabel[requisition.type]}</Pill>
        </div>
        <DetailList>
          <DetailRow label="Quest">
            {project.code} | {project.name}
            <span className={styles.address}>{address || 'N/A'}</span>
          </DetailRow>
          <DetailRow label="Wish no.">{requisition.number}</DetailRow>
          <DetailRow label="Created on">{formatLong(requisition.createdDate)}</DetailRow>
          {requisition.type === 'Material' && (
            <DetailRow label="Required">{formatLong(requisition.requiredDate)}</DetailRow>
          )}
          <DetailRow label="Status">
            <Pill tone={derivedStatusTone[status]}>
              {derivedStatusLabel[status]}: {requisition.items.length}
            </Pill>
          </DetailRow>
        </DetailList>
      </div>

      <SectionTitle>Wares</SectionTitle>
      <ul>
        {requisition.items.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              className={styles.itemRow}
              onClick={() => navigate(`/requisitions/${requisition.id}/items/${item.id}`)}
            >
              <span className={styles.itemQty}>{item.qty}</span>
              <span className={styles.itemText}>
                <span className={styles.itemTitle}>{item.description}</span>
                <span className={styles.itemSub}>{item.info ?? 'N/A'}</span>
                <span className={styles.pills}>
                  <Pill tone={itemStatusTone[item.status]}>{itemStatusLabel[item.status]}</Pill>
                  {requisition.type === 'Plant' && hireState(item) !== 'Waiting' && (
                    <Pill tone="accent">{hireStateLabel[hireState(item)]}</Pill>
                  )}
                </span>
              </span>
              <VineRight size={20} color="var(--rb-icon)" />
            </button>
          </li>
        ))}
      </ul>
      <div style={{ height: 24 }} />

      <ActionSheet
        open={menu.isOpen}
        title="Wish scroll"
        onClose={menu.close}
        actions={[{ label: 'Delete', tone: 'danger', onSelect: onDelete }]}
      />
      {remove.isPending && <BusyScreen message="Deleting the wish scroll..." />}
    </Page>
  )
}
