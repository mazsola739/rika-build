import { useNavigate } from 'react-router'
import background from '../../assets/landing-background.webp'
import { Logo } from '../../components/Logo'
import { Page } from '../../components/Page'
import { Card } from '../../components/ui'
import { CoveredWagon, Scroll } from '../../icons'
import styles from './LandingPage.module.css'

const tiles = [
  { to: '/grn', label: 'Cart arrivals', icon: CoveredWagon },
  { to: '/requisitions', label: 'Wish scrolls', icon: Scroll },
]

export function LandingPage() {
  const navigate = useNavigate()
  return (
    <Page title="RikaBuild" nav="menu" background="landing">
      <div className={styles.wrapper}>
        <div className={styles.grid}>
          {tiles.map(({ to, label, icon: Icon }) => (
            <Card key={to} className={styles.tile} onClick={() => navigate(to)} label={label}>
              <Icon size={34} strokeWidth={1.8} className={styles.icon} />
              <span className={styles.label}>{label}</span>
            </Card>
          ))}
        </div>
        <img className={styles.background} src={background} alt="" aria-hidden />
        <Logo className={styles.mark} size={44} color="#ffffff" strokeWidth={3.2} />
      </div>
    </Page>
  )
}
