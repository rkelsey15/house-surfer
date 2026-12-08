import { writeJSON } from './storage.js'

// "See all (N)" on Top opens the Map's List with just that chip switched on. The chip choice is
// saved like any chip change (hs.map_pins), so the Map reads it as normal when it opens; the rest
// (List view, "Top rated" filter, empty search) is a one-time note the Map picks up and clears.
let pending = null

export function openMapWith(chip, filter = 'all') {
  writeJSON('hs.map_pins', [chip])
  pending = { filter, view: 'list' }
}

export const peekMapIntent = () => pending
export const clearMapIntent = () => {
  pending = null
}
