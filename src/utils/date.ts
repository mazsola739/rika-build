/** Date helpers working with ISO calendar dates ("YYYY-MM-DD") in local time. */

const pad = (value: number) => String(value).padStart(2, '0')

/** Year, month and day of an ISO date as strings. */
function parts(iso: string): [year: string, month: string, day: string] {
  const [year = '', month = '', day = ''] = iso.slice(0, 10).split('-')
  return [year, month, day]
}

export function toIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function today(): string {
  return toIsoDate(new Date())
}

export function addDays(isoDate: string, days: number): string {
  const [y, m, d] = parts(isoDate)
  return toIsoDate(new Date(Number(y), Number(m) - 1, Number(d) + days))
}

/** dd/mm/yy for list cards. */
export function formatShort(iso: string | null | undefined): string {
  if (!iso) return 'N/A'
  const [y, m, d] = parts(iso)
  return `${d}/${m}/${y.slice(2)}`
}

/** dd/mm/yyyy for detail screens. */
export function formatLong(iso: string | null | undefined): string {
  if (!iso) return 'N/A'
  const [y, m, d] = parts(iso)
  return `${d}/${m}/${y}`
}

export function compareIso(a: string | null, b: string | null): number {
  return (a ?? '').localeCompare(b ?? '')
}

/** The ISO date as a local Date at midnight. */
export function fromIsoDate(iso: string): Date {
  const [y, m, d] = parts(iso)
  return new Date(Number(y), Number(m) - 1, Number(d))
}

// Always English, whatever language the browser or the computer uses.
const dayFormat = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})
const dayLongFormat = new Intl.DateTimeFormat('en-GB', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})
const monthFormat = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' })

/** "Sat 21 Nov 2026" for date fields. */
export function formatDay(iso: string): string {
  return dayFormat.format(fromIsoDate(iso)).replace(',', '')
}

/** "Saturday 21 November 2026" for screen readers. */
export function formatDayLong(iso: string): string {
  return dayLongFormat.format(fromIsoDate(iso)).replace(',', '')
}

/** "November 2026" for the calendar heading. */
export function formatMonth(iso: string): string {
  return monthFormat.format(fromIsoDate(iso))
}
