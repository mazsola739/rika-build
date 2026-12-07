import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import {
  Close,
  FeatherArrowLeft,
  MagicHourglass,
  Owl,
  SealCheck,
  SealX,
  StarCheck,
  WarningRune,
} from '../icons'
import styles from './overlays.module.css'
import { Button } from './ui'

/* ---------- Portal target inside the (possibly framed) app screen ---------- */

const OverlayRootContext = createContext<HTMLElement | null>(null)

export function OverlayRootProvider({ children }: { children: ReactNode }) {
  const [node, setNode] = useState<HTMLElement | null>(null)
  return (
    <OverlayRootContext.Provider value={node}>
      {children}
      <div ref={setNode} className={styles.overlayRoot} />
    </OverlayRootContext.Provider>
  )
}

export function Overlay({ children }: { children: ReactNode }) {
  const root = useContext(OverlayRootContext)
  return root ? createPortal(children, root) : null
}

/* ---------- Bottom sheet ---------- */

export function Sheet({
  open,
  title,
  onClose,
  onBack,
  height = 'auto',
  headerAction,
  children,
}: {
  open: boolean
  title: string
  onClose: () => void
  onBack?: () => void
  height?: 'auto' | 'tall'
  headerAction?: ReactNode
  children: ReactNode
}) {
  const [mounted, setMounted] = useState(open)
  useEffect(() => {
    if (open) setMounted(true)
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!mounted) return null
  return (
    <Overlay>
      <div
        className={styles.sheetRoot}
        data-open={open}
        onTransitionEnd={() => !open && setMounted(false)}
      >
        {/* biome-ignore lint/a11y/useKeyWithClickEvents lint/a11y/noStaticElementInteractions: tapping outside is a pointer shortcut; Escape and the close button cover the keyboard */}
        <div className={styles.scrim} onClick={onClose} />
        <section
          className={styles.sheet}
          data-height={height}
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <div className={styles.grabber} aria-hidden />
          <header className={styles.sheetHeader}>
            {onBack ? (
              <button type="button" className={styles.sheetIcon} onClick={onBack} aria-label="Back">
                <FeatherArrowLeft size={22} />
              </button>
            ) : (
              <span className={styles.sheetIconSpacer} />
            )}
            <h2>{title}</h2>
            {headerAction ?? (
              <button
                type="button"
                className={styles.sheetIcon}
                onClick={onClose}
                aria-label="Close"
              >
                <Close size={22} />
              </button>
            )}
          </header>
          <div className={styles.sheetBody}>{children}</div>
        </section>
      </div>
    </Overlay>
  )
}

/* ---------- Option list used inside sheets ---------- */

export function OptionList({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <div className={styles.optionGroup}>
      {label && <p className={styles.optionGroupLabel}>{label}</p>}
      <ul className={styles.optionList}>{children}</ul>
    </div>
  )
}

export function Option({
  title,
  subtitle,
  selected,
  disabled,
  trailing,
  onSelect,
}: {
  title: ReactNode
  subtitle?: ReactNode
  selected?: boolean
  disabled?: boolean
  trailing?: ReactNode
  onSelect: () => void
}) {
  return (
    <li>
      <button
        type="button"
        className={styles.option}
        onClick={onSelect}
        disabled={disabled}
        aria-current={selected || undefined}
      >
        <span className={styles.optionText}>
          <span className={styles.optionTitle}>{title}</span>
          {subtitle && <span className={styles.optionSubtitle}>{subtitle}</span>}
        </span>
        {trailing ?? (selected && <StarCheck size={20} className={styles.optionCheck} />)}
      </button>
    </li>
  )
}

/* ---------- Action sheet (the "⋯" menus) ---------- */

interface Action {
  label: string
  onSelect: () => void
  tone?: 'default' | 'danger'
  disabled?: boolean
}

export function ActionSheet({
  open,
  title,
  actions,
  onClose,
}: {
  open: boolean
  title: string
  actions: Action[]
  onClose: () => void
}) {
  return (
    <Sheet open={open} title={title} onClose={onClose}>
      <ul className={styles.actions}>
        {actions.map((action) => (
          <li key={action.label}>
            <button
              type="button"
              className={styles.action}
              data-tone={action.tone ?? 'default'}
              disabled={action.disabled}
              onClick={() => {
                onClose()
                action.onSelect()
              }}
            >
              {action.label}
            </button>
          </li>
        ))}
        <li>
          <button type="button" className={styles.action} data-tone="muted" onClick={onClose}>
            Cancel
          </button>
        </li>
      </ul>
    </Sheet>
  )
}

/* ---------- Confirm dialog ---------- */

interface ConfirmOptions {
  title: string
  body?: string
  confirmLabel?: string
  cancelLabel?: string
  tone?: 'default' | 'danger'
}

type ConfirmFn = (options: ConfirmOptions) => Promise<boolean>
const ConfirmContext = createContext<ConfirmFn | null>(null)

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<
    (ConfirmOptions & { resolve: (ok: boolean) => void }) | null
  >(null)

  const confirm = useCallback<ConfirmFn>(
    (options) => new Promise((resolve) => setRequest({ ...options, resolve })),
    [],
  )

  const close = (result: boolean) => {
    request?.resolve(result)
    setRequest(null)
  }

  useEffect(() => {
    if (!request) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      request.resolve(false)
      setRequest(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [request])

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {request && (
        <Overlay>
          <div className={styles.dialogRoot}>
            {/* biome-ignore lint/a11y/useKeyWithClickEvents lint/a11y/noStaticElementInteractions: tapping outside is a pointer shortcut; Escape and the close button cover the keyboard */}
            <div className={styles.scrim} onClick={() => close(false)} />
            <div
              className={styles.dialog}
              role="alertdialog"
              aria-modal="true"
              aria-label={request.title}
            >
              <h2>{request.title}</h2>
              {request.body && <p>{request.body}</p>}
              <div className={styles.dialogActions}>
                <Button variant="ghost" onClick={() => close(false)}>
                  {request.cancelLabel ?? 'Cancel'}
                </Button>
                <Button
                  variant={request.tone === 'danger' ? 'danger' : 'primary'}
                  onClick={() => close(true)}
                  autoFocus
                >
                  {request.confirmLabel ?? 'Continue'}
                </Button>
              </div>
            </div>
          </div>
        </Overlay>
      )}
    </ConfirmContext.Provider>
  )
}

export function useConfirm() {
  const confirm = useContext(ConfirmContext)
  if (!confirm) throw new Error('useConfirm must be used inside ConfirmProvider')
  return confirm
}

/* ---------- Toasts ---------- */

type ToastType = 'info' | 'success' | 'warning' | 'error'
interface Toast {
  id: number
  type: ToastType
  message: string
}
type Notify = (message: string, type?: ToastType) => void
const ToastContext = createContext<Notify | null>(null)

const toastIcons: Record<ToastType, ReactNode> = {
  info: <Owl size={20} />,
  success: <SealCheck size={20} />,
  warning: <WarningRune size={20} />,
  error: <SealX size={20} />,
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const counter = useRef(0)

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const notify = useCallback<Notify>(
    (message, type = 'info') => {
      const id = ++counter.current
      setToasts((current) => [...current.slice(-2), { id, type, message }])
      window.setTimeout(() => dismiss(id), 4500)
    },
    [dismiss],
  )

  return (
    <ToastContext.Provider value={notify}>
      {children}
      <Overlay>
        <div className={styles.toasts} aria-live="polite">
          {toasts.map((toast) => (
            <button
              type="button"
              key={toast.id}
              className={styles.toast}
              data-type={toast.type}
              onClick={() => dismiss(toast.id)}
            >
              {toastIcons[toast.type]}
              <span>{toast.message}</span>
            </button>
          ))}
        </div>
      </Overlay>
    </ToastContext.Provider>
  )
}

export function useNotify() {
  const notify = useContext(ToastContext)
  if (!notify) throw new Error('useNotify must be used inside ToastProvider')
  return notify
}

/* ---------- Full-screen busy / success states ---------- */

export function BusyScreen({ message }: { message: string }) {
  return (
    <Overlay>
      <div className={styles.statusScreen} role="status">
        <MagicHourglass size={44} className={styles.spin} />
        <p>{message}</p>
      </div>
    </Overlay>
  )
}

export function SuccessScreen({
  title,
  primaryLabel,
  onPrimary,
  secondaryLabel,
  onSecondary,
  children,
}: {
  title: string
  primaryLabel: string
  onPrimary: () => void
  secondaryLabel: string
  onSecondary: () => void
  /** Extra content under the title, such as the cart setting off after a pact. */
  children?: ReactNode
}) {
  return (
    <Overlay>
      <div className={styles.statusScreen} role="status">
        <SealCheck size={72} className={styles.successIcon} />
        <h2>{title}</h2>
        {children && <div className={styles.statusExtra}>{children}</div>}
        <Button onClick={onPrimary}>{primaryLabel}</Button>
        <span className={styles.or}>or</span>
        <Button variant="ghost" onClick={onSecondary}>
          {secondaryLabel}
        </Button>
      </div>
    </Overlay>
  )
}

/* ---------- Small hook for sheet open state ---------- */

export function useDisclosure(initial = false) {
  const [isOpen, setOpen] = useState(initial)
  return useMemo(
    () => ({ isOpen, open: () => setOpen(true), close: () => setOpen(false) }),
    [isOpen],
  )
}
