import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from 'react'
import { NavLink, useLocation } from 'react-router'
import { useCurrentUser } from '../api/hooks'
import {
  Castle,
  Close,
  CodeRunes,
  CoveredWagon,
  FlagTower,
  type IconComponent,
  MagicDoor,
  MagicWand,
  Owl,
  Scroll,
} from '../icons'
import { PORTFOLIO_URL, REPO_URL } from '../site'
import { ContactDialog } from './ContactDialog'
import styles from './SideMenu.module.css'

interface SideMenuState {
  isOpen: boolean
  open: () => void
  close: () => void
}

const SideMenuContext = createContext<SideMenuState | null>(null)

export function SideMenuProvider({ children }: { children: ReactNode }) {
  // The menu belongs to the page it was opened on, so any navigation closes it.
  const { pathname } = useLocation()
  const [openOn, setOpenOn] = useState<string | null>(null)
  const isOpen = openOn === pathname

  const value = useMemo(
    () => ({ isOpen, open: () => setOpenOn(pathname), close: () => setOpenOn(null) }),
    [isOpen, pathname],
  )

  return (
    <SideMenuContext.Provider value={value}>
      {children}
      <SideMenu />
    </SideMenuContext.Provider>
  )
}

export function useSideMenu() {
  const context = useContext(SideMenuContext)
  if (!context) throw new Error('useSideMenu must be used inside SideMenuProvider')
  return context
}

const items: { to: string; label: string; icon: IconComponent; end?: boolean }[] = [
  { to: '/', label: 'Great hall', icon: Castle, end: true },
  { to: '/requisitions', label: 'Wish scrolls', icon: Scroll },
  { to: '/grn', label: 'Cart arrivals', icon: CoveredWagon },
  { to: '/company', label: 'Switch guild', icon: FlagTower },
  { to: '/settings', label: 'Spellbook', icon: MagicWand },
]

/** Ways out of the tale: they open in a new tab, so the demo stays where it was. Contact me follows. */
const outside: { href: string; label: string; hint: string; icon: IconComponent }[] = [
  { href: PORTFOLIO_URL, label: 'Portfolio', hint: "Rika's other projects", icon: MagicDoor },
  { href: REPO_URL, label: 'Source code', hint: 'rika-build on GitHub', icon: CodeRunes },
]

function SideMenu() {
  const { isOpen, close } = useSideMenu()
  const { data: user } = useCurrentUser()
  const [contactOpen, setContactOpen] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, close])

  return (
    <div className={styles.root} data-open={isOpen} aria-hidden={!isOpen}>
      {/* biome-ignore lint/a11y/useKeyWithClickEvents lint/a11y/noStaticElementInteractions: tapping outside is a pointer shortcut; Escape and the close button cover the keyboard */}
      <div className={styles.scrim} onClick={close} />
      <nav className={styles.panel} aria-label="Main menu">
        <div className={styles.profile}>
          <div className={styles.avatar} aria-hidden>
            {user?.initials ?? ''}
          </div>
          <div className={styles.profileText}>
            <strong>{user?.name}</strong>
            <span>{user?.companyName}</span>
          </div>
          <button type="button" className={styles.close} onClick={close} aria-label="Close menu">
            <Close size={22} />
          </button>
        </div>
        <ul className={styles.list}>
          {items.map(({ to, label, icon: Icon, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  isActive ? `${styles.link} ${styles.active}` : styles.link
                }
                tabIndex={isOpen ? 0 : -1}
                onClick={close}
              >
                <Icon size={22} />
                <span>{label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
        <ul className={styles.outside}>
          {outside.map(({ href, label, hint, icon: Icon }) => (
            <li key={href}>
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                className={styles.link}
                tabIndex={isOpen ? 0 : -1}
              >
                <Icon size={22} />
                <span className={styles.linkText}>
                  {label}
                  <small>{hint}</small>
                </span>
                <span className={styles.srOnly}> (opens in a new tab)</span>
              </a>
            </li>
          ))}
          <li>
            <button
              type="button"
              className={styles.link}
              tabIndex={isOpen ? 0 : -1}
              onClick={() => setContactOpen(true)}
            >
              <Owl size={22} />
              <span className={styles.linkText}>
                Contact me
                <small>Send Rika an owl</small>
              </span>
            </button>
          </li>
        </ul>
      </nav>
      <ContactDialog open={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  )
}
