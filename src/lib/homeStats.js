import { useMemo } from 'react'
import { useComments } from './CommentsContext.jsx'
import { useRatings } from './RatingsContext.jsx'
import { computeStats, sampleStats } from './statsCore.js'

// Average rating, "hot this week" and "top of the week" for every home, used
// by the map, the list and Top. Same sources as the home page: made-up sample
// ratings plus your own. The maths is in statsCore.js and the chip rules are in
// rules.js (read the table at the top of that file).
//
// Pin picture (by priority; chips use the rules, not this):
//   crown (purple) | gold 4.5+ with at least 3 ratings | 3.5 and up green | under 3.5 blue | unrated gray
// Hot = 2 or more comments or ratings in the last 7 days (flame badge).
// Top of the week = the one hot home with the best average (3+ ratings): purple + crown.
export { pinKind } from './statsCore.js'

// Returns a Map: homeId -> { avg (number or null), count, hot, activity, week }
export function useHomeStats(homes) {
  const sample = useMemo(() => sampleStats(homes), [homes])
  const { ratings } = useRatings()
  const { comments } = useComments()
  return useMemo(() => computeStats(homes, sample, ratings, comments), [homes, sample, ratings, comments])
}
