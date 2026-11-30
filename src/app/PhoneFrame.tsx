import { type ReactNode, useEffect, useState } from 'react'

import { Footer } from './Footer'
import styles from './PhoneFrame.module.css'

const SCREEN_W = 390
const SCREEN_H = 844
const BEZEL = 12
const PAGE_MARGIN = 32
/** Room for the footer under the phone. */
const FOOTER_H = 84

const FRAME_W = SCREEN_W + BEZEL * 2
const FRAME_H = SCREEN_H + BEZEL * 2

/**
 * Real phones and narrow windows get the app full-screen, everything else gets the drawn device
 * with the footer under it.
 */
const FULLSCREEN_QUERY = '(max-width: 600px), (pointer: coarse) and (max-width: 900px)'

function useFullscreen() {
  const [fullscreen, setFullscreen] = useState(
    () => window.matchMedia?.(FULLSCREEN_QUERY).matches ?? false,
  )
  useEffect(() => {
    const query = window.matchMedia?.(FULLSCREEN_QUERY)
    if (!query) return
    const onChange = () => setFullscreen(query.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])
  return fullscreen
}

function fitScale() {
  return Math.min(
    1,
    (window.innerHeight - PAGE_MARGIN * 2 - FOOTER_H) / FRAME_H,
    (window.innerWidth - PAGE_MARGIN * 2) / FRAME_W,
  )
}

function useFrameScale() {
  const [scale, setScale] = useState(fitScale)
  useEffect(() => {
    const onResize = () => setScale(fitScale())
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  return Math.max(scale, 0.4)
}

export function PhoneFrame({ children }: { children: ReactNode }) {
  const fullscreen = useFullscreen()
  const scale = useFrameScale()

  if (fullscreen) {
    return <div className={styles.fullscreen}>{children}</div>
  }

  return (
    <div className={styles.stage}>
      <div className={styles.sizer} style={{ width: FRAME_W * scale, height: FRAME_H * scale }}>
        <div
          className={styles.device}
          style={{
            width: FRAME_W,
            height: FRAME_H,
            transform: `scale(${scale})`,
          }}
        >
          <span className={`${styles.button} ${styles.action}`} aria-hidden />
          <span className={`${styles.button} ${styles.volumeUp}`} aria-hidden />
          <span className={`${styles.button} ${styles.volumeDown}`} aria-hidden />
          <span className={`${styles.button} ${styles.power}`} aria-hidden />
          <div className={styles.screen} data-framed="true">
            {children}
            <span className={styles.island} aria-hidden />
            <span className={styles.homeIndicator} aria-hidden />
          </div>
        </div>
      </div>
      <Footer />
    </div>
  )
}
