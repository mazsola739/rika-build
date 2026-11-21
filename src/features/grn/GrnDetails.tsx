import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router'

import { useGrn } from '../../api/hooks'
import { useNotify } from '../../components/overlays'
import { Page } from '../../components/Page'
import { DetailList, DetailRow, Pill, SectionTitle, SkeletonList } from '../../components/ui'
import { formatLong } from '../../utils/date'
import { methodLabel, typeLabel } from '../shared/labels'
import styles from './grn.module.css'
import { PhotoGallery } from './Photos'

export function GrnDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const notify = useNotify()
  const { data: grn, isError } = useGrn(id)

  useEffect(() => {
    if (isError) {
      notify('Cart arrival not found', 'error')
      navigate('/grn', { replace: true })
    }
  }, [isError, navigate, notify])

  useEffect(() => {
    if (grn?.isDraft) navigate(`/grn/draft/${grn.id}`, { replace: true })
  }, [grn, navigate])

  if (!grn) {
    return (
      <Page title="Detailed view" backTo="/grn?tab=Submitted">
        <SkeletonList rows={4} />
      </Page>
    )
  }

  const address = [...grn.project.address, grn.project.postcode].join(', ')
  const lineLabel = grn.method === 'Delivery' ? 'This arrival' : 'Sent back'

  return (
    <Page title="Detailed view" backTo="/grn?tab=Submitted">
      <div className={styles.panel}>
        <DetailList>
          <DetailRow label="Quest">
            {grn.project.code} | {grn.project.name}
            <span className={styles.address}>{address}</span>
          </DetailRow>
          <DetailRow label="Merchant">{grn.supplier.name}</DetailRow>
          <DetailRow label="Pact">{grn.orderNumber}</DetailRow>
          <DetailRow label="Arrival reference">{grn.reference}</DetailRow>
          <DetailRow label="Arrival date">{formatLong(grn.deliveryDate)}</DetailRow>
          <DetailRow label="Status">
            <Pill tone="success">Sealed</Pill>
          </DetailRow>
          <DetailRow label="Type">
            <Pill outline>{typeLabel.Material}</Pill>
          </DetailRow>
          <DetailRow label="Cart arrival type">
            <Pill tone={grn.method === 'Delivery' ? 'primary' : 'accent'}>
              {methodLabel[grn.method]}
            </Pill>
          </DetailRow>
        </DetailList>
      </div>

      {grn.receiptPhotos.length > 0 && (
        <>
          <SectionTitle>Receipt photos</SectionTitle>
          <div className={styles.section}>
            <PhotoGallery ids={grn.receiptPhotos} label="Receipt photo" />
          </div>
        </>
      )}
      {grn.itemPhotos.length > 0 && (
        <>
          <SectionTitle>Ware photos</SectionTitle>
          <div className={styles.section}>
            <PhotoGallery ids={grn.itemPhotos} label="Ware photo" />
          </div>
        </>
      )}

      <SectionTitle>Wares</SectionTitle>
      <div className={`${styles.lines} ${styles.section}`}>
        {grn.lines.map((entry) => {
          const line = grn.order.lines.find((l) => l.lineNumber === entry.lineNumber)
          if (!line) return null
          const after = entry.deliveredAfter ?? line.qtyDelivered
          const remain = grn.method === 'Delivery' ? Math.max(0, line.qtyOrdered - after) : after
          return (
            <article key={entry.lineNumber} className={styles.line}>
              <div className={styles.lineHeader}>
                <span className={styles.lineNumber}>{line.lineNumber}</span>
                <span className={styles.lineText}>
                  <span className={styles.lineTitle}>{line.description}</span>
                  <span className={styles.lineSub}>Unit: {line.unit}</span>
                </span>
              </div>
              <dl className={styles.figures}>
                <div>
                  <dt>In the pact</dt>
                  <dd>{line.qtyOrdered}</dd>
                </div>
                <div>
                  <dt>{lineLabel}</dt>
                  <dd data-highlight="true">{entry.qty}</dd>
                </div>
                <div>
                  <dt>Remain</dt>
                  <dd>{remain}</dd>
                </div>
              </dl>
            </article>
          )
        })}
      </div>
      <div style={{ height: 24 }} />
    </Page>
  )
}
