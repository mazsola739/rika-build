import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import {
  useDefaults,
  useDeleteRequisition,
  useRequisition,
  useSaveRequisitionDraft,
  useSubmitRequisition,
} from '../../api/hooks'
import {
  isValid,
  MAX_QTY,
  type RequisitionFormItem,
  type RequisitionFormValues,
  validateRequisition,
} from '../../api/logic'
import type { RequisitionInput, RequisitionType } from '../../api/types'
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
import { CardToggle, CompanyPicker, ProjectPicker, Switch } from '../../components/pickers'
import { Button, QuantityStepper, SkeletonList } from '../../components/ui'
import { Cauldron, Plus, ThreeStars, TreasureChest, WizardHat } from '../../icons'
import { today } from '../../utils/date'
import { typeLabel } from '../shared/labels'
import { useUnsavedGuard } from '../shared/useUnsavedGuard'
import { ItemPicker } from './ItemPicker'
import styles from './requisitions.module.css'

interface FormItem extends RequisitionFormItem {
  description: string
  info: string | null
  unit: string
}

interface FormState extends RequisitionFormValues {
  items: FormItem[]
}

const emptyForm = (type: RequisitionType): FormState => ({
  companyId: null,
  projectId: null,
  type,
  requiredDate: null,
  items: [],
})

function toInput(form: FormState): RequisitionInput {
  return {
    companyId: form.companyId ?? '',
    projectId: form.projectId ?? '',
    type: form.type,
    requiredDate: form.type === 'Material' ? form.requiredDate : null,
    items: form.items.map((item) => ({
      itemCode: item.itemCode,
      qty: item.qty,
      onHireDate: form.type === 'Plant' ? item.onHireDate : null,
      offHireDate: form.type === 'Plant' && !item.offHireUnknown ? item.offHireDate : null,
    })),
  }
}

export function RequisitionForm() {
  const { id } = useParams()
  const isNew = !id
  const navigate = useNavigate()
  const notify = useNotify()
  const confirm = useConfirm()
  const menu = useDisclosure()
  const picker = useDisclosure()

  const { data: defaults } = useDefaults()
  const { data: draft, isError } = useRequisition(id)
  const save = useSaveRequisitionDraft()
  const submit = useSubmitRequisition()
  const remove = useDeleteRequisition()

  const [form, setForm] = useState<FormState | null>(null)
  const [initial, setInitial] = useState<string>('')
  const [showErrors, setShowErrors] = useState(false)
  const [submittedId, setSubmittedId] = useState<string | null>(null)

  // Initialise from defaults (new) or from the stored draft (edit).
  useEffect(() => {
    if (form) return
    if (isNew && defaults) {
      const next = emptyForm(defaults.requisitionType)
      setForm(next)
      setInitial(JSON.stringify(next))
    }
    if (!isNew && draft) {
      const next: FormState = {
        companyId: draft.companyId,
        projectId: draft.projectId,
        type: draft.type,
        requiredDate: draft.requiredDate,
        items: draft.items.map((item) => ({
          itemCode: item.itemCode,
          description: item.description,
          info: item.info,
          unit: item.unit,
          qty: item.qty,
          onHireDate: item.onHireDate,
          offHireDate: item.offHireDate,
          offHireUnknown: draft.type === 'Plant' && !item.offHireDate,
        })),
      }
      setForm(next)
      setInitial(JSON.stringify(next))
    }
  }, [form, isNew, defaults, draft])

  useEffect(() => {
    if (isError) {
      notify('Wish sketch could not be loaded', 'error')
      navigate('/requisitions', { replace: true })
    }
  }, [isError, navigate, notify])

  const errors = useMemo(() => (form ? validateRequisition(form) : null), [form])
  const valid = !!errors && isValid(errors)
  const dirty = !!form && JSON.stringify(form) !== initial
  const guard = useUnsavedGuard(dirty && !submittedId)

  if (!form || !errors) {
    return (
      <Page title={isNew ? 'New wish' : 'Detailed view'} backTo="/requisitions">
        <SkeletonList rows={4} />
      </Page>
    )
  }

  const shown = showErrors ? errors : { itemErrors: {} as typeof errors.itemErrors }
  const update = (patch: Partial<FormState>) => setForm({ ...form, ...patch })
  const updateItem = (code: string, patch: Partial<FormItem>) =>
    update({
      items: form.items.map((item) => (item.itemCode === code ? { ...item, ...patch } : item)),
    })

  const onSaveDraft = () => {
    if (!valid) {
      setShowErrors(true)
      notify('Fill in the highlighted fields first', 'warning')
      return
    }
    save.mutate(
      { id: id ?? null, input: toInput(form) },
      {
        onSuccess: (saved) => {
          setInitial(JSON.stringify(form))
          if (isNew) {
            notify('Wish sketch created', 'success')
            guard.allowNavigation()
            navigate(`/requisitions/draft/${saved.id}`, { replace: true })
          } else {
            notify('The wish sketch has been updated', 'success')
          }
        },
        onError: () => notify('Wish sketch not saved, please try again', 'error'),
      },
    )
  }

  const onDelete = async () => {
    const ok = await confirm({
      title: 'Delete the wish scroll',
      body: 'Are you sure you want to do this?',
      tone: 'danger',
    })
    if (!ok) return
    guard.allowNavigation()
    if (!id) {
      notify('The wish scroll has been deleted', 'success')
      navigate('/requisitions', { replace: true })
      return
    }
    remove.mutate(id, {
      onSuccess: () => {
        notify('The wish sketch has been deleted', 'success')
        navigate('/requisitions', { replace: true })
      },
      onError: (error) => notify(error.message, 'error'),
    })
  }

  const onSubmit = async () => {
    if (!valid) {
      setShowErrors(true)
      notify('Fill in the highlighted fields first', 'warning')
      return
    }
    const ok = await confirm({
      title: 'Seal the wish scroll',
      body: 'Are you sure you want to do this?',
      confirmLabel: 'Seal',
    })
    if (!ok) return
    submit.mutate(
      { id: id ?? null, input: toInput(form) },
      {
        onSuccess: (result) => setSubmittedId(result.id),
        onError: (error) => notify(error.message || 'Sealing the wish scroll failed', 'error'),
      },
    )
  }

  if (submittedId) {
    return (
      <SuccessScreen
        title="Wish scroll sealed"
        primaryLabel="View your wish scroll"
        onPrimary={() => navigate(`/requisitions/${submittedId}`, { replace: true })}
        secondaryLabel="Go to the dashboard"
        onSecondary={() => navigate('/requisitions', { replace: true })}
      />
    )
  }

  return (
    <Page
      title={isNew ? 'New wish' : 'Detailed view'}
      backTo="/requisitions"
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
      <div className={styles.form}>
        <CompanyPicker
          value={form.companyId}
          error={shown.companyId}
          onChange={(company) =>
            update({
              companyId: company.id,
              projectId: company.id === form.companyId ? form.projectId : null,
            })
          }
        />
        <ProjectPicker
          companyId={form.companyId}
          value={form.projectId}
          error={shown.projectId}
          onChange={(project) => update({ projectId: project.id })}
        />
        <CardToggle
          label="Type"
          value={form.type}
          onChange={(type) => update({ type })}
          options={[
            { value: 'Material', label: typeLabel.Material, icon: TreasureChest },
            { value: 'Plant', label: typeLabel.Plant, icon: WizardHat },
          ]}
        />
        {form.type === 'Material' && (
          <DateField
            label="Required arrival date"
            min={today()}
            value={form.requiredDate}
            error={shown.requiredDate}
            onChange={(requiredDate) => update({ requiredDate })}
          />
        )}

        <div className={styles.itemsHeader}>
          <h2>Wares</h2>
          <button type="button" className={styles.addButton} onClick={picker.open}>
            <Plus size={18} /> Add ware
          </button>
        </div>

        {form.items.length === 0 ? (
          <p
            className={styles.emptyItems}
            style={shown.items ? { borderColor: 'var(--rb-danger)' } : undefined}
          >
            {shown.items ?? 'No wares yet. Tap “Add ware” to choose from the catalogue.'}
          </p>
        ) : (
          form.items.map((item) => {
            const itemErrors = shown.itemErrors[item.itemCode] ?? {}
            return (
              <article key={item.itemCode} className={styles.formItem}>
                <div className={styles.formItemHeader}>
                  <span className={styles.itemText}>
                    <span className={styles.itemTitle}>{item.description}</span>
                    <span className={styles.itemSub}>
                      {item.info ?? item.itemCode} · {item.unit}
                    </span>
                  </span>
                  <button
                    type="button"
                    className={styles.iconButton}
                    aria-label={`Remove ${item.description}`}
                    onClick={() =>
                      update({ items: form.items.filter((i) => i.itemCode !== item.itemCode) })
                    }
                  >
                    <Cauldron size={18} />
                  </button>
                </div>
                <div className={styles.qtyRow}>
                  <span>Quantity</span>
                  <QuantityStepper
                    label={`Quantity of ${item.description}`}
                    value={item.qty}
                    max={MAX_QTY}
                    invalid={!!itemErrors.qty}
                    onChange={(qty) => updateItem(item.itemCode, { qty })}
                  />
                </div>
                {itemErrors.qty && <p className={styles.inlineError}>{itemErrors.qty}</p>}
                {form.type === 'Plant' && (
                  <>
                    <div className={styles.dates}>
                      <DateField
                        label="Summon date"
                        min={today()}
                        value={item.onHireDate}
                        error={itemErrors.onHireDate}
                        onChange={(onHireDate) => updateItem(item.itemCode, { onHireDate })}
                      />
                      {!item.offHireUnknown && (
                        <DateField
                          label="Release date"
                          min={item.onHireDate ?? today()}
                          value={item.offHireDate}
                          error={itemErrors.offHireDate}
                          onChange={(offHireDate) => updateItem(item.itemCode, { offHireDate })}
                        />
                      )}
                    </div>
                    <Switch
                      label="Release date unknown"
                      checked={item.offHireUnknown}
                      onChange={(offHireUnknown) =>
                        updateItem(item.itemCode, {
                          offHireUnknown,
                          offHireDate: offHireUnknown ? null : item.offHireDate,
                        })
                      }
                    />
                  </>
                )}
              </article>
            )
          })
        )}
      </div>

      <ItemPicker
        open={picker.isOpen}
        onClose={picker.close}
        selectedCodes={form.items.map((item) => item.itemCode)}
        onPick={(item) =>
          update({
            items: [
              ...form.items,
              {
                itemCode: item.code,
                description: item.description,
                info: item.info,
                unit: item.unit,
                qty: 0,
                onHireDate: null,
                offHireDate: null,
                offHireUnknown: true,
              },
            ],
          })
        }
      />
      <ActionSheet
        open={menu.isOpen}
        title="Wish scroll"
        onClose={menu.close}
        actions={[
          { label: isNew ? 'Save as sketch' : 'Save modifications', onSelect: onSaveDraft },
          { label: 'Delete', tone: 'danger', onSelect: onDelete },
        ]}
      />
      {save.isPending && <BusyScreen message="Saving the wish sketch..." />}
      {submit.isPending && <BusyScreen message="Sealing the wish scroll..." />}
      {remove.isPending && <BusyScreen message="Deleting the wish scroll..." />}
    </Page>
  )
}
