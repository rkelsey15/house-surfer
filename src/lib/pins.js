// Map pin look: each kind differs by SHAPE as well as color, so the map still
// reads for people with a color vision difference (WCAG 1.4.1).
//
//   unrated  hollow gray circle
//   low      blue filled circle   (under 3.5)
//   mid      green filled square  (3.5 or more, not Gold yet)
//   high     gold filled star     (4.5+ with 3+ ratings)
//   week     purple filled diamond, with a crown badge on top
//   hot      a flame badge on top of whatever pin the home has
//
// The LOOK is one picture per home, by priority (crown, gold, the rest). The CHIPS below are
// defined by their rules in rules.js (see the table there), not by the look: a home shows under
// every chip whose rule it meets, so the crown home also shows under Gold (if it is 4.5+ from
// 3+ ratings) and under Hot.

import { meetsChip } from './rules.js'

export const PIN_KINDS = ['unrated', 'low', 'mid', 'high', 'week']

// Fixed hex values so they read on both the light and dark map.
export const PIN_COLORS = { unrated: '#8a9591', low: '#2f7fd0', mid: '#2e9e6b', high: '#f2c200', week: '#8e5bd0' }

export const PIN_SHAPES = { unrated: 'circle-hollow', low: 'circle', mid: 'square', high: 'star', week: 'diamond' }

export const pinShape = (kind) => PIN_SHAPES[kind] ?? 'circle'

// The map's filter chips, in the order they show. Each chip draws the pin (`kind`), the flame or
// crown (`badge`) or an icon (`icon`). `name` is what a screen reader says first; `rule` is the
// one-line meaning, read as the description and shown on tap, focus or hover. The rule text must
// match the table in rules.js. The keys are saved in the browser (hs.map_pins), so never rename one.
export const PIN_FILTERS = [
  { key: 'unrated', kind: 'unrated', label: 'Unrated', name: 'Unrated homes', rule: 'No ratings yet.' },
  { key: 'low', kind: 'low', label: 'Under 3.5', name: 'Homes under 3.5', rule: 'Average under 3.5 stars.' },
  { key: 'mid', kind: 'mid', label: '3.5 and up', name: 'Homes rated 3.5 and up', rule: 'Average 3.5 or more, not Gold yet (Gold needs 3 ratings).' },
  { key: 'high', kind: 'high', label: 'Gold', name: 'Gold homes', rule: 'Average 4.5 or more from at least 3 ratings.' },
  { key: 'hot', badge: 'flame', label: 'Hot', name: 'Hot homes', rule: '2 or more ratings or comments in the last 7 days.' },
  { key: 'week', kind: 'week', badge: 'crown', label: 'Home of the week', name: 'Home of the week', rule: 'The hot home with the best average (at least 3 ratings).' },
  { key: 'mine', icon: 'person', label: 'Mine', name: 'Mine, homes I rated', rule: 'Homes you rated.' },
]
export const PIN_FILTER_KEYS = PIN_FILTERS.map((f) => f.key)

// What a first-time visitor sees: only the standout homes. "All" turns everything on.
export const DEFAULT_PIN_FILTER = ['high', 'hot', 'week']
export const isDefaultPinFilter = (on) => on.length === DEFAULT_PIN_FILTER.length && DEFAULT_PIN_FILTER.every((k) => on.includes(k))

// A home shows when it meets the rule of ANY chip that is switched on (rules.js has the table).
// `stat` is the home's stats, `on` the list of chip keys switched on, `mine` whether the visitor
// rated it. There is no exception: a home you rated is hidden like any other unless a chip it
// meets is on (the Mine chip is how to see your rated homes).
export const passesPinFilter = (stat, on, mine = false) => on.some((key) => meetsChip(key, stat, mine))

// True when the visitor rated this home but the chips that are on hide it. Drives the line
// "Saved. Turn on Mine to see your rated homes."
export const ratedButHidden = (stat, on, rated) => !!rated && !passesPinFilter(stat, on, true)
export const SAVED_HIDDEN_TEXT = 'Saved. Turn on Mine to see your rated homes.'

// Read the saved choice back: keep only known keys; anything unreadable means the default.
export const cleanPinFilter = (saved) => (Array.isArray(saved) ? PIN_FILTER_KEYS.filter((k) => saved.includes(k)) : DEFAULT_PIN_FILTER)

// Screen reader name for a chip, like "Gold homes, shown".
export const pinFilterName = (f, isOn) => `${f.name}, ${isOn ? 'shown' : 'hidden'}`

// The rule line under the chips: the chip name and its state in bold, then its rule, like
// "Gold, on: average 4.5 or more from at least 3 ratings." The words come from `f.rule` (the one
// text the PRD table also holds), so the line can never drift from the rule.
export function ruleLine(f, isOn) {
  const lead = `${f.label}, ${isOn ? 'on' : 'off'}:`
  const rest = f.rule.charAt(0).toLowerCase() + f.rule.slice(1)
  return { lead, rest, text: `${lead} ${rest}` }
}

// Corner points of a polygon pin, centered on (0, 0), for a pin of radius r.
// Circles have no points (they are drawn with an arc).
export function shapePoints(shape, r) {
  if (shape === 'square') {
    const s = r * 0.9
    return [[-s, -s], [s, -s], [s, s], [-s, s]]
  }
  if (shape === 'diamond') {
    const s = r * 1.25
    return [[0, -s], [s, 0], [0, s], [-s, 0]]
  }
  if (shape === 'star') {
    const outer = r * 1.45
    const inner = outer * 0.45
    return Array.from({ length: 10 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 5
      const d = i % 2 === 0 ? outer : inner
      return [Math.cos(a) * d, Math.sin(a) * d]
    })
  }
  return []
}

// The Home of the week pin stands out from the rest: at least 1.75 times the size of the other
// pins (never under 7 px, so it shows even at the city zoom where other pins are 3 px), with a
// white halo, and it is painted last so nothing covers it. Same diamond shape and color.
export const WEEK_MIN_RADIUS = 7
export const WEEK_SCALE = 1.75
export const WEEK_HALO = 3 // px of white around the diamond, with a thin dark edge (reads on light and dark tiles)
export const weekPinRadius = (radius) => Math.max(WEEK_MIN_RADIUS, Math.round(radius * WEEK_SCALE))

// Flame badge size on hot homes (shown from zoom 15). Was 14 and 18 px.
export const flameSize = (zoom) => (zoom >= 17 ? 20 : 16)
// Crown badge size on the Home of the week (shown at every zoom: there is only one). Was 26 px.
export const CROWN_SIZE = 30

// Paint order: the Home of the week last, so it sits on top of every other pin.
export const paintOrder = (homes, stats) => {
  const week = homes.filter((h) => stats.get(h.id)?.week)
  return week.length ? homes.filter((h) => !stats.get(h.id)?.week).concat(week) : homes
}

// How a pin is outlined: gold gets a dark rim so it can't pass for orange,
// unrated is outline only, the week diamond gets a white halo, the rest get a white rim.
export function pinStyle(kind, radius, big = false) {
  if (kind === 'week') {
    return { radius: weekPinRadius(radius), color: '#ffffff', weight: big ? 3 : 2, fill: true, fillColor: PIN_COLORS.week, fillOpacity: 1, halo: WEEK_HALO }
  }
  const ring = big ? 1.5 : 1
  if (kind === 'unrated') {
    return { radius: Math.max(2, Math.round(radius * 0.75)), color: PIN_COLORS.unrated, weight: radius > 5 ? 2 : 1.5, fill: false, fillColor: PIN_COLORS.unrated, fillOpacity: 0 }
  }
  if (kind === 'high') {
    return { radius, color: '#4a3b00', weight: ring * 1.5, fill: true, fillColor: PIN_COLORS.high, fillOpacity: 1 }
  }
  return { radius, color: '#ffffff', weight: radius > 5 ? 2 * ring : ring, fill: true, fillColor: PIN_COLORS[kind], fillOpacity: 0.95 }
}
