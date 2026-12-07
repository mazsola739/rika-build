import { type CSSProperties, useEffect, useRef } from 'react'
import { Overlay } from '../../components/overlays'
import { golemParts } from '../../icons'
import { sparkle } from '../../icons/Icon'
import styles from './GolemRitual.module.css'

/** How long the summoning (or the release) takes on screen. */
export const RITUAL_MS = 1700

/** Where each stone comes from (summon) or rolls off to (release), in icon units, and when. */
const stones: {
  part: keyof typeof golemParts
  x: number
  y: number
  spin: number
  delay: number
}[] = [
  { part: 'legs', x: 0, y: 14, spin: 0, delay: 0 },
  { part: 'body', x: -16, y: 10, spin: -40, delay: 180 },
  { part: 'leftArm', x: -14, y: -6, spin: -90, delay: 380 },
  { part: 'rightArm', x: 14, y: -6, spin: 90, delay: 460 },
  { part: 'head', x: 10, y: -16, spin: 60, delay: 640 },
]

const sparks = [
  { x: 2, y: 3, s: 1.8, delay: 0 },
  { x: 22, y: 2, s: 2.2, delay: 90 },
  { x: 23.5, y: 15, s: 1.5, delay: 160 },
  { x: 0.5, y: 17, s: 1.6, delay: 60 },
  { x: 12, y: -2.5, s: 1.4, delay: 130 },
]

/**
 * A full-screen moment while a golem is summoned to the quest or released from it:
 * its stones fly together and its eyes light up, or the light goes out and the stones tumble apart.
 * Only shown without reduced motion; `onDone` runs once the stones have settled.
 */
export function GolemRitual({
  mode,
  name,
  onDone,
}: {
  mode: 'summon' | 'release'
  name: string
  onDone: () => void
}) {
  const done = useRef(onDone)
  done.current = onDone
  useEffect(() => {
    const timer = window.setTimeout(() => done.current(), RITUAL_MS)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <Overlay>
      <div className={styles.ritual} data-mode={mode} role="status">
        <svg
          className={styles.golem}
          viewBox="-5 -5 34 34"
          width={168}
          height={168}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <ellipse className={styles.shadow} cx="12" cy="23" rx="7" ry="1.1" />
          {stones.map(({ part, x, y, spin, delay }) => (
            <g
              key={part}
              className={styles.stone}
              style={
                {
                  '--x': `${x}px`,
                  '--y': `${y}px`,
                  '--spin': `${spin}deg`,
                  '--delay': `${delay}ms`,
                } as CSSProperties
              }
            >
              {golemParts[part]}
            </g>
          ))}
          <g className={styles.eyes}>{golemParts.eyes}</g>
          {sparks.map(({ x, y, s, delay }) => (
            <path
              key={`${x}-${y}`}
              className={styles.spark}
              d={sparkle(x, y, s)}
              fill="currentColor"
              stroke="none"
              style={{ '--delay': `${delay}ms` } as CSSProperties}
            />
          ))}
        </svg>
        <p>
          {mode === 'summon'
            ? `The stones gather: ${name} is waking up...`
            : `${name} bows and crumbles back into pebbles...`}
        </p>
      </div>
    </Overlay>
  )
}
