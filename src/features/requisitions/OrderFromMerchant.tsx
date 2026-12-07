import { useEffect, useId, useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import type { OrderView } from '../../api/api'
import { useMerchantQuotes, usePlaceOrder, useRequisition } from '../../api/hooks'
import { canOrderItem } from '../../api/logic'
import { BusyScreen, SuccessScreen, useConfirm, useNotify } from '../../components/overlays'
import { Page } from '../../components/Page'
import { Button, EmptyState, RadioOption, SectionTitle, SkeletonList } from '../../components/ui'
import { CrownCoin, StarCheck, TreasureChest } from '../../icons'
import { formatLong } from '../../utils/date'
import { CartJourney } from '../grn/CartRoad'
import { crowns, typeLabel, unitName } from '../shared/labels'
import styles from './order.module.css'

const days = (n: number) => (n === 1 ? 'a day' : `${n} days`)

/**
 * Ordering the blessed wares of a wish scroll: tick the wares, pick a merchant from the ones
 * that carry all of them, check the basket and seal the pact.
 */
export function OrderFromMerchant() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const notify = useNotify()
  const confirm = useConfirm()
  const merchantsName = useId()
  const { data: requisition, isError } = useRequisition(id)
  const place = usePlaceOrder()
  const [placed, setPlaced] = useState<OrderView | null>(null)

  const blessed = useMemo(() => requisition?.items.filter(canOrderItem) ?? [], [requisition])
  const [chosen, setChosen] = useState<string[] | null>(null)
  const [supplierId, setSupplierId] = useState<string | null>(null)

  // Start with the wares named in the address (from a ware's page), or with every blessed one.
  useEffect(() => {
    if (chosen !== null || blessed.length === 0) return
    const asked = params.get('items')?.split(',') ?? []
    const preset = blessed.filter((item) => asked.includes(item.id)).map((item) => item.id)
    setChosen(preset.length > 0 ? preset : blessed.map((item) => item.id))
  }, [blessed, chosen, params])

  const itemIds = useMemo(
    () => blessed.filter((item) => chosen?.includes(item.id)).map((item) => item.id),
    [blessed, chosen],
  )
  const quotes = useMerchantQuotes(id, itemIds)
  const selected = quotes.data?.find((q) => q.supplier.id === supplierId) ?? null

  // A merchant that no longer carries every ticked ware drops out of the choice.
  useEffect(() => {
    if (supplierId && quotes.data && !quotes.data.some((q) => q.supplier.id === supplierId))
      setSupplierId(null)
  }, [quotes.data, supplierId])

  useEffect(() => {
    if (isError) {
      notify('Wish scroll not found', 'error')
      navigate('/requisitions', { replace: true })
    }
  }, [isError, navigate, notify])

  const back = `/requisitions/${id}`

  if (placed) {
    return (
      <SuccessScreen
        title={`Pact ${placed.number} sealed`}
        primaryLabel="Follow the cart"
        onPrimary={() =>
          navigate(`/grn/orders/${placed.number}?method=Delivery`, { replace: true })
        }
        secondaryLabel="Back to the wish scroll"
        onSecondary={() => navigate(back, { replace: true })}
      >
        <p className={styles.successLead}>{placed.supplier.name} shook hands on it.</p>
        <CartJourney order={placed} animate />
      </SuccessScreen>
    )
  }

  const toggle = (itemId: string) =>
    setChosen((current) =>
      current?.includes(itemId)
        ? current.filter((x) => x !== itemId)
        : [...(current ?? []), itemId],
    )

  const onSeal = async () => {
    if (!selected || !id) return
    const ok = await confirm({
      title: 'Seal the pact',
      body: `${crowns(selected.total)} to ${selected.supplier.name}. Shall the owl fly?`,
      confirmLabel: 'Seal the pact',
    })
    if (!ok) return
    place.mutate(
      { requisitionId: id, itemIds, supplierId: selected.supplier.id },
      {
        onSuccess: setPlaced,
        onError: (error) => notify(error.message || 'The pact could not be sealed', 'error'),
      },
    )
  }

  return (
    <Page
      title="Order from a merchant"
      backTo={back}
      footer={
        blessed.length > 0 && (
          <Button block onClick={onSeal} disabled={!selected || place.isPending}>
            {selected ? `Seal the pact · ${crowns(selected.total)}` : 'Pick a merchant first'}
          </Button>
        )
      }
    >
      {!requisition ? (
        <SkeletonList rows={4} />
      ) : blessed.length === 0 ? (
        <EmptyState
          icon={<TreasureChest size={28} />}
          title="Nothing blessed is left to order"
          text="Every blessed ware of this wish scroll already has its pact."
          action={<Button onClick={() => navigate(back)}>Back to the wish scroll</Button>}
        />
      ) : (
        <>
          <p className={styles.intro}>
            {requisition.number} · {typeLabel[requisition.type]} for {requisition.project.name}
          </p>

          <fieldset className={styles.group}>
            <legend className={styles.legend}>Blessed wares</legend>
            <ul className={styles.wares}>
              {blessed.map((item) => {
                const on = chosen?.includes(item.id) ?? false
                return (
                  <li key={item.id}>
                    <label className={styles.ware} data-checked={on}>
                      <input
                        type="checkbox"
                        className="visually-hidden"
                        checked={on}
                        onChange={() => toggle(item.id)}
                      />
                      <span className={styles.check} aria-hidden>
                        {on && <StarCheck size={16} strokeWidth={2.4} />}
                      </span>
                      <span className={styles.wareText}>
                        <span className={styles.wareTitle}>{item.description}</span>
                        <span className={styles.wareSub}>
                          {requisition.type === 'Plant'
                            ? `${item.qty} for hire, by the ${unitName(item.unit)}`
                            : `${item.qty} ${unitName(item.unit, item.qty)}`}
                        </span>
                      </span>
                    </label>
                  </li>
                )
              })}
            </ul>
          </fieldset>

          <SectionTitle>Merchants</SectionTitle>
          {itemIds.length === 0 ? (
            <p className={styles.note}>Tick at least one ware to hear the merchants' prices.</p>
          ) : quotes.isLoading ? (
            <SkeletonList rows={2} />
          ) : quotes.isError ? (
            <p className={styles.note}>{quotes.error.message}</p>
          ) : quotes.data && quotes.data.length > 0 ? (
            <div className={styles.merchants} role="radiogroup" aria-label="Merchants">
              {quotes.data.map((q, index) => (
                <RadioOption
                  key={q.supplier.id}
                  name={merchantsName}
                  checked={q.supplier.id === supplierId}
                  onChange={() => setSupplierId(q.supplier.id)}
                  className={styles.merchant}
                >
                  <span className={styles.merchantTop}>
                    <span className={styles.merchantName}>{q.supplier.name}</span>
                    <span className={styles.price}>{crowns(q.total)}</span>
                  </span>
                  <span className={styles.merchantSub}>
                    The cart needs {days(q.leadDays)}: at the quest by {formatLong(q.deliveryDate)}
                  </span>
                  {index === 0 && quotes.data.length > 1 && (
                    <span className={styles.badge}>Kindest price</span>
                  )}
                </RadioOption>
              ))}
            </div>
          ) : (
            <p className={styles.note}>
              No single merchant carries all of these wares. Untick some and order them in two
              pacts.
            </p>
          )}

          {selected && (
            <section aria-labelledby="basket-title">
              <SectionTitle>
                <span id="basket-title">Your basket</span>
              </SectionTitle>
              <div className={styles.basket}>
                <ul>
                  {selected.lines.map((line) => (
                    <li key={line.itemId} className={styles.basketLine}>
                      <span className={styles.basketQty}>{line.qty} ×</span>
                      <span className={styles.wareText}>
                        <span className={styles.wareTitle}>{line.description}</span>
                        <span className={styles.wareSub}>
                          {crowns(line.price)} a {unitName(line.unit)}
                        </span>
                      </span>
                      <span className={styles.basketSum}>{line.total.toLocaleString('en-GB')}</span>
                    </li>
                  ))}
                </ul>
                <p className={styles.total}>
                  <CrownCoin size={22} />
                  <span>Altogether</span>
                  <strong>{crowns(selected.total)}</strong>
                </p>
              </div>
            </section>
          )}
          <div style={{ height: 24 }} />
        </>
      )}
      {place.isPending && <BusyScreen message="The owl is carrying the pact..." />}
    </Page>
  )
}
