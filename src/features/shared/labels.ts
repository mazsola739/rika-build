import type { CartStage, DerivedStatus, HireState } from '../../api/logic'
import type { GrnMethod, ItemStatus, RequisitionType } from '../../api/types'

/*
 * The fairy-tale names the app shows for its fixed values.
 * The data and the URLs keep the plain values (Pending, Material, Delivery...),
 * only what is on screen changes.
 */

export const itemStatusLabel: Record<ItemStatus, string> = {
  Pending: 'Awaiting',
  Approved: 'Blessed',
  Quoted: 'Foretold',
  Ordered: 'Sent by owl',
  Rejected: 'Banished',
}

export const derivedStatusLabel: Record<DerivedStatus, string> = {
  Draft: 'Sketch',
  Submitted: 'Sealed',
  Rejected: 'Banished',
  Approved: 'Blessed',
  Finished: 'Happily ever after',
  'In progress': 'Brewing',
}

export const typeLabel: Record<RequisitionType, string> = {
  Material: 'Provisions',
  Plant: 'Golems',
}

export const methodLabel: Record<GrnMethod, string> = {
  Delivery: 'Arrival',
  Return: 'Send back',
}

export const cartStageLabel: Record<CartStage, string> = {
  Sealed: 'Pact sealed',
  Loaded: 'Loaded',
  Road: 'On the road',
  Arrived: 'Arrived',
}

export const hireStateLabel: Record<HireState, string> = {
  Waiting: 'Not summoned yet',
  Summoned: 'Summoned',
  Released: 'Released',
}

/** Prices in the realm are counted in gold crowns. */
export const crowns = (amount: number) =>
  `${amount.toLocaleString('en-GB')} gold crown${amount === 1 ? '' : 's'}`

const unitNames: Record<string, [string, string]> = {
  EACH: ['piece', 'pieces'],
  BOX: ['box', 'boxes'],
}

/** "bag" / "bags" for a ware's unit; EACH reads as "piece". */
export function unitName(unit: string, count = 1): string {
  const [one, many] = unitNames[unit] ?? [unit.toLowerCase(), `${unit.toLowerCase()}s`]
  return count === 1 ? one : many
}
