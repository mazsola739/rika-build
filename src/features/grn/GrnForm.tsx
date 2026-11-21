import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import { useDeleteGrn, useGrn, useOrder, useSaveGrnDraft, useSubmitGrn } from '../../api/hooks'
import { isValid, validateGrn } from '../../api/logic'
import type { GrnInput, GrnMethod } from '../../api/types'
import { DateField } from '../../components/DateField'
import {
  ActionSheet,
  BusyScreen,
  SuccessScreen,
  useConfirm,
  useDisclosure,
  useNotify,
} from '../../components/overlays'
import { HeaderAction, Page } from '../../components/Page'
import { Button, SkeletonList, TextInput } from '../../components/ui'
import { ThreeStars } from '../../icons'
import { today } from '../../utils/date'
import { useUnsavedGuard } from '../shared/useUnsavedGuard'
import styles from './grn.module.css'
import { PhotoSection } from './Photos'
import { EditableLine, MethodLane, OrderCard } from './shared'

interface FormState {
  method: GrnMethod
  reference: string
  deliveryDate: string | null
  quantities: Record<string, number>
  receiptPhotos: string[]
  itemPhotos: string[]
}

export function GrnForm() {
  const { orderNumber: orderParam, id } = useParams()
  const [params] = useSearchParams()
  const isNew = !id
  const navigate = useNavigate()
  const notify = useNotify()
  const confirm = useConfirm()
  const menu = useDisclosure()

  const { data: draft, isError: draftError } = useGrn(id)
  const orderNumber = orderParam ?? draft?.orderNumber
  const { data: order, isError: orderError } = useOrder(orderNumber)
  const save = useSaveGrnDraft()
  const submit = useSubmitGrn()
  const remove = useDeleteGrn()

  const [form, setForm] = useState<FormState | null>(null)
  const [initial, setInitial] = useState('')
  const [showErrors, setShowErrors] = useState(false)
  const [submittedId, setSubmittedId] = useState<string | null>(null)

  useEffect(() => {
    if (form || !order) return
    let next: FormState | null = null
    if (isNew) {
      next = {
        method: (params.get('method') as GrnMethod | null) ?? 'Delivery',
        reference: '',
        deliveryDate: today(),
        quantities: {},
        receiptPhotos: [],
        itemPhotos: [],
      }
    } else if (draft) {
      next = {
        method: draft.method,
        reference: draft.reference,
        deliveryDate: draft.deliveryDate,
        // Order lines missing from the draft simply start at 0.
        quantities: Object.fromEntries(draft.lines.map((line) => [line.lineNumber, line.qty])),
        receiptPhotos: draft.receiptPhotos,
        itemPhotos: draft.itemPhotos,
      }
    }
    if (next) {
      setForm(next)
      setInitial(JSON.stringify(next))
    }
  }, [form, order, draft, isNew, params])

  useEffect(() => {
    if (draftError || orderError) {
      notify('Error loading data', 'error')
      navigate('/grn', { replace: true })
    }
  }, [draftError, orderError, navigate, notify])

  const errors = useMemo(
    () => (form && order ? validateGrn(form, order.lines) : null),
    [form, order],
  )
  const valid = !!errors && isValid(errors)
  const dirty = !!form && JSON.stringify(form) !== initial
  const guard = useUnsavedGuard(dirty && !submittedId)

  if (!form || !order || !errors) {
    return (
      <Page title="Cart arrival: review & seal" backTo="/grn">
        <SkeletonList rows={4} />
      </Page>
    )
  }

  const shown = showErrors ? errors : { lineErrors: {} as Record<string, string> }
  const update = (patch: Partial<FormState>) => setForm({ ...form, ...patch })

  const toInput = (): GrnInput => ({
    orderNumber: order.number,
    method: form.method,
    reference: form.reference,
    deliveryDate: form.deliveryDate ?? today(),
    lines: order.lines.map((line) => ({
      lineNumber: line.lineNumber,
      qty: form.quantities[line.lineNumber] ?? 0,
    })),
    receiptPhotos: form.receiptPhotos,
    itemPhotos: form.itemPhotos,
  })

  const requireValid = () => {
    if (valid) return true
    setShowErrors(true)
    notify('Fill in the highlighted fields first', 'warning')
    return false
  }

  const onSaveDraft = () => {
    if (!requireValid()) return
    save.mutate(
      { id: id ?? null, input: toInput() },
      {
        onSuccess: (saved) => {
          notify('The cart arrival has been saved.', 'success')
          setInitial(JSON.stringify(form))
          if (isNew) {
            guard.allowNavigation()
            navigate(`/grn/draft/${saved.id}`, { replace: true })
          }
        },
        onError: () =>
          notify(
            isNew ? 'Failed to save the cart arrival.' : 'Failed to update the arrival sketch',
            'error',
          ),
      },
    )
  }

  const onDelete = async () => {
    const ok = await confirm({
      title: 'Delete the cart arrival',
      body: 'Are you sure you want to do this?',
      tone: 'danger',
    })
    if (!ok) return
    guard.allowNavigation()
    if (!id) {
      notify('The cart arrival has been deleted', 'success')
      navigate('/grn', { replace: true })
      return
    }
    remove.mutate(id, {
      onSuccess: () => {
        notify('The arrival sketch has been deleted', 'success')
        navigate('/grn', { replace: true })
      },
      onError: () => notify('Error deleting the cart arrival, try again later!', 'error'),
    })
  }

  const onSubmit = async () => {
    if (!requireValid()) return
    const ok = await confirm({
      title: 'Seal the cart arrival',
      body: 'Are you sure you want to do this?',
      confirmLabel: 'Seal',
    })
    if (!ok) return
    submit.mutate(
      { id: id ?? null, input: toInput() },
      {
        onSuccess: (result) => setSubmittedId(result.id),
        onError: (error) => notify(error.message || 'Sealing the cart arrival failed', 'error'),
      },
    )
  }

  if (submittedId) {
    return (
      <SuccessScreen
        title="The cart arrival is sealed."
        primaryLabel="View your cart arrival"
        onPrimary={() => navigate(`/grn/${submittedId}`, { replace: true })}
        secondaryLabel="Go to the dashboard"
        onSecondary={() => navigate('/grn?tab=Submitted', { replace: true })}
      />
    )
  }

  return (
    <Page
      title="Cart arrival: review & seal"
      backTo={isNew ? undefined : '/grn'}
      actions={
        <HeaderAction label="More actions" onClick={menu.open}>
          <ThreeStars size={24} />
        </HeaderAction>
      }
      footer={
        <Button block onClick={onSubmit} disabled={submit.isPending}>
          Seal
        </Button>
      }
    >
      <MethodLane method={form.method} />
      <OrderCard order={order} />
      <div className={styles.form}>
        <TextInput
          label="Arrival reference"
          placeholder="E.g.: 123456"
          value={form.reference}
          error={shown.reference}
          onChange={(event) => update({ reference: event.target.value })}
        />
        <DateField
          label="Arrival date"
          max={today()}
          value={form.deliveryDate}
          error={shown.deliveryDate}
          onChange={(deliveryDate) => update({ deliveryDate })}
        />

        <h2 className={styles.sectionLabel}>Photos</h2>
        <PhotoSection
          receipts={form.receiptPhotos}
          items={form.itemPhotos}
          onChange={(kind, ids) =>
            update(kind === 'receipts' ? { receiptPhotos: ids } : { itemPhotos: ids })
          }
        />

        <h2 className={styles.sectionLabel}>Wares</h2>
        {shown.lines && <p className={styles.lineError}>{shown.lines}</p>}
        <div className={styles.lines}>
          {order.lines.map((line) => (
            <EditableLine
              key={line.lineNumber}
              line={line}
              method={form.method}
              qty={form.quantities[line.lineNumber] ?? 0}
              error={shown.lineErrors[line.lineNumber]}
              onChange={(qty) =>
                update({ quantities: { ...form.quantities, [line.lineNumber]: qty } })
              }
            />
          ))}
        </div>
      </div>

      <ActionSheet
        open={menu.isOpen}
        title="Cart arrival"
        onClose={menu.close}
        actions={[
          { label: isNew ? 'Save as sketch' : 'Save modifications', onSelect: onSaveDraft },
          { label: 'Delete', tone: 'danger', onSelect: onDelete },
        ]}
      />
      {save.isPending && <BusyScreen message="Saving the arrival sketch..." />}
      {submit.isPending && <BusyScreen message="Sealing the cart arrival..." />}
      {remove.isPending && <BusyScreen message="Deleting the cart arrival..." />}
    </Page>
  )
}
