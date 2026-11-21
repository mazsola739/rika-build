import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach } from 'vitest'

import { setApiLatency } from '../api/api'
import { resetDbForTests } from '../api/db'

setApiLatency(0)

beforeEach(() => {
  window.localStorage.clear()
  resetDbForTests()
})

afterEach(() => {
  cleanup()
})
