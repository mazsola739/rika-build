import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from 'react'

import { readStored, writeStored } from '../utils/storage'

export type ModePreference = 'light' | 'dark' | 'system'
export type Mode = 'light' | 'dark'

interface ThemeState {
  modePreference: ModePreference
  mode: Mode
  setModePreference: (mode: ModePreference) => void
}

const ThemeContext = createContext<ThemeState | null>(null)

const MODE_KEY = 'rika-build:mode'

const prefersDark = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [modePreference, setModeState] = useState<ModePreference>(() =>
    readStored<ModePreference>(MODE_KEY, 'light'),
  )
  const [systemDark, setSystemDark] = useState(prefersDark)

  useEffect(() => {
    const query = window.matchMedia?.('(prefers-color-scheme: dark)')
    if (!query) return
    const onChange = (event: MediaQueryListEvent) => setSystemDark(event.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  const value = useMemo<ThemeState>(
    () => ({
      modePreference,
      mode: modePreference === 'system' ? (systemDark ? 'dark' : 'light') : modePreference,
      setModePreference: (next) => {
        setModeState(next)
        writeStored(MODE_KEY, next)
      },
    }),
    [modePreference, systemDark],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) throw new Error('useTheme must be used inside ThemeProvider')
  return context
}
