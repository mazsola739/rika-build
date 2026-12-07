/**
 * Date helpers working with ISO calendar dates ("YYYY-MM-DD") in local time.
 *
 * RikaBuild's tale takes place in the year 1426: the realm's clock is the real date
 * 600 years ago, and the months carry fairy-tale names. Everything is in English,
 * whatever language the browser or the computer uses.
 */

/** How far back the realm's clock runs. */
export const REALM_YEARS_BACK = 600

const MONTHS = [
  'Frostmoon',
  'Snowmelt',
  'Seedmoon',
  'Rainbloom',
  'Blossommoon',
  'Sunmoon',
  'Meadowmoon',
  'Goldmoon',
  'Harvestmoon',
  'Leaffall',
  'Mistmoon',
  'Starnight',
] as const

/** Short month names for the list cards: "21 Mist". */
const SHORT_MONTHS = [
  'Frost',
  'Snow',
  'Seed',
  'Rain',
  'Blossom',
  'Sun',
  'Meadow',
  'Gold',
  'Harvest',
  'Leaf',
  'Mist',
  'Star',
] as const

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

const pad = (value: number) => String(value).padStart(2, '0')

/** Year, month and day of an ISO date as numbers. */
function parts(iso: string): [year: number, month: number, day: number] {
  const [year = '', month = '', day = ''] = iso.slice(0, 10).split('-')
  return [Number(year), Number(month), Number(day)]
}

export function toIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** Today in the realm: the real date, 600 years back. */
export function today(): string {
  const now = new Date()
  now.setFullYear(now.getFullYear() - REALM_YEARS_BACK)
  return toIsoDate(now)
}

/** The ISO date as a local Date at midnight. */
export function fromIsoDate(iso: string): Date {
  const [y, m, d] = parts(iso)
  const date = new Date(2000, m - 1, d)
  date.setFullYear(y) // years below 100 would be read as 19xx by the constructor
  return date
}

export function addDays(isoDate: string, days: number): string {
  const date = fromIsoDate(isoDate)
  date.setDate(date.getDate() + days)
  return toIsoDate(date)
}

/** Whole days from one ISO date to another (negative when `to` comes first). */
export function daysBetween(from: string, to: string): number {
  return Math.round((fromIsoDate(to).getTime() - fromIsoDate(from).getTime()) / 86_400_000)
}

export function compareIso(a: string | null, b: string | null): number {
  return (a ?? '').localeCompare(b ?? '')
}

const monthName = (iso: string) => MONTHS[parts(iso)[1] - 1] ?? ''
const shortMonth = (iso: string) => SHORT_MONTHS[parts(iso)[1] - 1] ?? ''
const weekday = (iso: string) => WEEKDAYS[fromIsoDate(iso).getDay()] ?? ''

/** "21 Mist" for list cards. */
export function formatShort(iso: string | null | undefined): string {
  if (!iso) return 'N/A'
  return `${pad(parts(iso)[2])} ${shortMonth(iso)}`
}

/** "21 Mistmoon 1426" for detail screens. */
export function formatLong(iso: string | null | undefined): string {
  if (!iso) return 'N/A'
  const [y, , d] = parts(iso)
  return `${d} ${monthName(iso)} ${y}`
}

/** "Sat 21 Mist 1426" for date fields. */
export function formatDay(iso: string): string {
  const [y, , d] = parts(iso)
  return `${weekday(iso).slice(0, 3)} ${d} ${shortMonth(iso)} ${y}`
}

/** "Saturday 21 Mistmoon 1426" for screen readers. */
export function formatDayLong(iso: string): string {
  const [y, , d] = parts(iso)
  return `${weekday(iso)} ${d} ${monthName(iso)} ${y}`
}

/** "Mistmoon 1426" for the calendar heading. */
export function formatMonth(iso: string): string {
  return `${monthName(iso)} ${parts(iso)[0]}`
}
