import { describe, expect, it } from 'vitest'

import {
  addDays,
  formatDay,
  formatDayLong,
  formatLong,
  formatMonth,
  formatShort,
  REALM_YEARS_BACK,
  today,
} from './date'

describe('the realm clock', () => {
  it('runs 600 years behind the real calendar', () => {
    const now = new Date()
    const monthDay = `${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
    expect(Number(today().slice(0, 4))).toBe(now.getFullYear() - REALM_YEARS_BACK)
    expect(today().slice(5)).toBe(monthDay)
  })

  it('moves across months and years', () => {
    expect(addDays('1426-11-30', 1)).toBe('1426-12-01')
    expect(addDays('1426-12-31', 1)).toBe('1427-01-01')
    expect(addDays('1427-03-01', -1)).toBe('1427-02-28')
  })
})

describe('fairy-tale dates', () => {
  it('writes short dates for the cards', () => {
    expect(formatShort('1426-11-21')).toBe('21 Mist')
    expect(formatShort('1426-12-03')).toBe('03 Star')
    expect(formatShort(null)).toBe('N/A')
  })

  it('writes long dates, field values and calendar headings', () => {
    expect(formatLong('1426-11-07')).toBe('7 Mistmoon 1426')
    expect(formatDay('1426-11-21')).toBe('Tue 21 Mist 1426')
    expect(formatDayLong('1426-12-01')).toBe('Friday 1 Starnight 1426')
    expect(formatMonth('1427-01-15')).toBe('Frostmoon 1427')
  })
})
