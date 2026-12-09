import { useState } from 'react'
import { ContactDialog } from '../components/ContactDialog'
import { PORTFOLIO_URL, REPO_URL, SUPPORT_URL } from '../site'
import styles from './Footer.module.css'

/**
 * Like the footers of my other project pages: years and stack, a joke line, then the links.
 * Only the desktop shows it, under the drawn phone; on a real phone the side menu has the links.
 */
export function Footer() {
  const [contactOpen, setContactOpen] = useState(false)

  return (
    <footer className={styles.footer}>
      <p>2021–2026 · React, TypeScript, TanStack Query, React Router, CSS Modules</p>
      <p>Six hundred years behind schedule, which is about normal for a building site.</p>
      <p>
        <a href={PORTFOLIO_URL} target="_blank" rel="noreferrer" className={styles.link}>
          Portfolio<span className={styles.srOnly}> (opens in a new tab)</span>
        </a>
        {' · '}
        <a href={REPO_URL} target="_blank" rel="noreferrer" className={styles.link}>
          GitHub<span className={styles.srOnly}> (opens in a new tab)</span>
        </a>
        {' · '}
        <a href={SUPPORT_URL} target="_blank" rel="noreferrer" className={styles.link}>
          Sponsor me<span className={styles.srOnly}> (opens in a new tab)</span>
        </a>
        {' · '}
        <button type="button" className={styles.link} onClick={() => setContactOpen(true)}>
          Contact me
        </button>
      </p>
      <ContactDialog open={contactOpen} onClose={() => setContactOpen(false)} />
    </footer>
  )
}
