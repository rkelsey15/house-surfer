import { GOLD_MIN_RATINGS, HOT_DAYS, HOT_MIN_ACTIVITY, isGold, isMidUp, isUnrated, meetsChip } from './rules.js'
import { sampleRating, sampleRecentRatings } from './sampleData.js'

// The maths behind homeStats.js, with no React in it so tests can run the real code.
// Per home: made-up sample ratings plus the visitor's own ratings and comments.

const WEEK_MS = HOT_DAYS * 86400000

// Sample part: depends only on the homes, so it is built once.
export function sampleStats(homes) {
  // Only made-up recent ratings count as sample activity. (The sample comments' dates are
  // made up relative to today, and counting them would make about 1 in 5 homes "hot".)
  const map = new Map()
  for (const h of homes) {
    const { count, sum } = sampleRating(h.id)
    map.set(h.id, { count, sum, recent: sampleRecentRatings(h.id) })
  }
  return map
}

// Returns a Map: homeId -> { avg (number or null), count, hot, activity, recentRatings, recentComments, week }
// activity = ratings and comments in the last 7 days = recentRatings + recentComments. A recent rating
// is always one of the home's ratings, so recentRatings <= count (sample: recent <= sample count).
//   ratings: { homeId: { stars, at } }    comments: the visitor's saved comments
export function computeStats(homes, sample, ratings, comments, now = Date.now()) {
  const cutoff = now - WEEK_MS
  const recentComments = new Map()
  const recentRated = new Set() // the visitor rated it in the last 7 days (one rating per home)
  for (const c of comments) {
    if (!c.deleted_at && new Date(c.created_at).getTime() >= cutoff) recentComments.set(c.home_id, (recentComments.get(c.home_id) ?? 0) + 1)
  }
  for (const [id, r] of Object.entries(ratings)) {
    if (r?.stars && new Date(r.at).getTime() >= cutoff) recentRated.add(id)
  }
  // One pass over every home. `stat.week` (the crown) goes to exactly ONE home: the hot
  // home with the best average, needing at least 3 ratings; ties go to more ratings.
  // This is the same rule Top uses (lib/top.js reads these stats), so the crown on the
  // map and the "Home of the week" card can never disagree. Thresholds are in rules.js.
  const out = new Map()
  let best = null
  for (const h of homes) {
    const s = sample.get(h.id)
    const mine = ratings[h.id]?.stars ?? 0
    const count = s.count + (mine ? 1 : 0)
    const avg = count ? (s.sum + mine) / count : null
    const recentRatings = s.recent + (recentRated.has(h.id) ? 1 : 0)
    const recentComments_ = recentComments.get(h.id) ?? 0
    const activity = recentRatings + recentComments_
    const hot = activity >= HOT_MIN_ACTIVITY
    const stat = { avg, count, hot, activity, recentRatings, recentComments: recentComments_, week: false }
    out.set(h.id, stat)
    if (hot && count >= GOLD_MIN_RATINGS) {
      if (!best || avg > best.avg || (avg === best.avg && count > best.count)) best = { ...stat, id: h.id }
    }
  }
  if (best) out.get(best.id).week = true
  return out
}

// How many homes meet one chip's rule: the number behind a chip. Top's "See all (N)" uses the
// same rule, so the two always agree. `ratings` are the visitor's own (for the Mine chip).
export function chipCount(key, homes, stats, ratings = {}) {
  let n = 0
  for (const h of homes) {
    const stat = stats.get(h.id)
    if (stat && meetsChip(key, stat, !!ratings[h.id])) n++
  }
  return n
}

// The pin PICTURE for a home (one per home, by priority): week (purple diamond + crown),
// high (gold star), mid (green square), low (blue circle), unrated (hollow gray circle).
// This is only how the pin looks. Which chips a home shows under is decided by the rules in
// rules.js, not by this.
export function pinKind(stat) {
  if (stat.week) return 'week'
  if (isUnrated(stat)) return 'unrated'
  if (isGold(stat)) return 'high'
  if (isMidUp(stat)) return 'mid'
  return 'low'
}
