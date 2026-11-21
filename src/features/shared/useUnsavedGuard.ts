import { useEffect, useRef } from 'react'
import { useBlocker } from 'react-router'

import { useConfirm } from '../../components/overlays'

/**
 * Asks before leaving a form with unsaved changes.
 * Call `allowNavigation()` right before navigating away on purpose (after save, submit, delete).
 */
export function useUnsavedGuard(dirty: boolean) {
  const confirm = useConfirm()
  const bypass = useRef(false)

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirty && !bypass.current && currentLocation.pathname !== nextLocation.pathname,
  )

  useEffect(() => {
    if (blocker.state !== 'blocked') return
    let cancelled = false
    confirm({
      title: 'You have unsaved changes',
      body: 'Continue without saving?',
      confirmLabel: 'Continue',
    }).then((ok) => {
      if (cancelled) return
      if (ok) blocker.proceed()
      else blocker.reset()
    })
    return () => {
      cancelled = true
    }
  }, [blocker, confirm])

  return {
    allowNavigation: () => {
      bypass.current = true
    },
  }
}
