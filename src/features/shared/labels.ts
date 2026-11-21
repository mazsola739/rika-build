import type { DerivedStatus } from '../../api/logic'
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
