import type { ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { FeatherArrowLeft, StarMenu } from '../icons'
import styles from './Page.module.css'
import { useSideMenu } from './SideMenu'

interface PageProps {
  title: string
  /** "menu" shows the hamburger (top-level screens), "back" shows a back arrow. */
  nav?: 'menu' | 'back'
  /** Where the back arrow goes; defaults to browser history. */
  backTo?: string
  onBack?: () => void
  actions?: ReactNode
  /** Content pinned under the header (tabs, filters). */
  subheader?: ReactNode
  /** Sticky action bar at the bottom of the screen. */
  footer?: ReactNode
  /** Floating action button or other overlays. */
  overlay?: ReactNode
  background?: 'default' | 'landing'
  children: ReactNode
}

export function Page({
  title,
  nav = 'back',
  backTo,
  onBack,
  actions,
  subheader,
  footer,
  overlay,
  background = 'default',
  children,
}: PageProps) {
  const navigate = useNavigate()
  const { open } = useSideMenu()

  const goBack = () => {
    if (onBack) return onBack()
    if (backTo) return navigate(backTo)
    navigate(-1)
  }

  return (
    <div className={styles.page} data-background={background}>
      <header className={styles.header}>
        <div className={styles.headerRow}>
          {nav === 'menu' ? (
            <button
              type="button"
              className={styles.iconButton}
              onClick={open}
              aria-label="Open menu"
            >
              <StarMenu size={26} strokeWidth={2.2} />
            </button>
          ) : (
            <button type="button" className={styles.iconButton} onClick={goBack} aria-label="Back">
              <FeatherArrowLeft size={24} strokeWidth={2.2} />
            </button>
          )}
          <h1 className={styles.title}>{title}</h1>
          {actions && <div className={styles.actions}>{actions}</div>}
        </div>
      </header>
      {subheader && <div className={styles.subheader}>{subheader}</div>}
      <main className={styles.content}>{children}</main>
      {footer && <footer className={styles.footer}>{footer}</footer>}
      {overlay}
    </div>
  )
}

export function HeaderAction({
  label,
  onClick,
  children,
}: {
  label: string
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button type="button" className={styles.iconButton} onClick={onClick} aria-label={label}>
      {children}
    </button>
  )
}
