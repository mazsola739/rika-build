import { NavLink, Outlet, useLocation } from 'react-router'
import { ConfirmProvider, OverlayRootProvider, ToastProvider } from '../components/overlays'
import { SideMenuProvider } from '../components/SideMenu'
import { CoveredWagon, Scroll } from '../icons'
import { useTheme } from '../theme/ThemeContext'
import styles from './AppLayout.module.css'

const BOTTOM_NAV_ROUTES = ['/requisitions', '/grn']

export function AppLayout() {
  const { palette, mode } = useTheme()
  const { pathname } = useLocation()
  const showNav = BOTTOM_NAV_ROUTES.includes(pathname.replace(/\/$/, ''))

  return (
    <div className={`rb-theme ${styles.root}`} data-palette={palette} data-mode={mode}>
      <OverlayRootProvider>
        <ToastProvider>
          <ConfirmProvider>
            <SideMenuProvider>
              <div className={styles.screen} data-nav={showNav}>
                <Outlet />
              </div>
              {showNav && <BottomNav />}
            </SideMenuProvider>
          </ConfirmProvider>
        </ToastProvider>
      </OverlayRootProvider>
    </div>
  )
}

function BottomNav() {
  return (
    <nav className={styles.bottomNav} aria-label="Sections">
      <NavLink to="/grn" className={styles.navItem}>
        <CoveredWagon size={24} />
        <span>Cart arrivals</span>
      </NavLink>
      <NavLink to="/requisitions" className={styles.navItem}>
        <Scroll size={24} />
        <span>Wish scrolls</span>
      </NavLink>
    </nav>
  )
}
