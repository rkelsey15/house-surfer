import { useRatings } from './RatingsContext.jsx'
import { useStoredState } from './useStoredState.js'
import { useHomeStats } from './homeStats.js'
import { DEFAULT_PIN_FILTER, cleanPinFilter, ratedButHidden } from './pins.js'

// True when the visitor has rated this home but the map's current chips would hide it (and Mine
// is off). The screens then say "Saved. Turn on Mine to see your rated homes." The chip choice is
// the saved one (hs.map_pins), the same one the Map opens with.
export function useRatedHidden(homes, homeId) {
  const stats = useHomeStats(homes)
  const { ratings } = useRatings()
  const [on] = useStoredState('hs.map_pins', DEFAULT_PIN_FILTER, cleanPinFilter)
  const stat = stats.get(homeId)
  return !!stat && ratedButHidden(stat, on, !!ratings[homeId])
}
