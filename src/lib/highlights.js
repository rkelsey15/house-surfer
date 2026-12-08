// Home highlights: up to 3 short chips and a one-line description for the home page.
// The facts come from King County records (scripts/highlights.mjs) and sit in homes.json under
// short keys: v (views, levels 2 to 4), st stories, lot sq ft, porch sq ft, deck sq ft,
// fp fireplaces, bsmt finished basement sq ft, dl daylight basement, gar attached garage sq ft,
// bgar basement garage sq ft, reno year renovated, brick (outside mostly brick or stone).
// The thresholds below are chosen to be special: each one matches about 5 to 25% of houses.
// Changing them needs no data rebuild.
//
// "Porch" is not said to be a "front" porch because the county file does not say where it is.
// There is no Lake Union view: the county files it under "lake or creek".

export const MAX_HIGHLIGHTS = 3
const MAX_VIEWS = 2 // a home with four views still leaves room for other chips

export const BIG_PORCH = 150 // sq ft, open plus enclosed
export const BIG_DECK = 300
export const LARGE_LOT = 7200
export const FINISHED_BASEMENT = 400

// label = the chip; phrase = the same thing inside a sentence.
const VIEWS = [
  ['sky', 'Skyline view', 'a skyline view'],
  ['snd', 'Puget Sound view', 'a Puget Sound view'],
  ['oly', 'Olympics view', 'an Olympics view'],
  ['rai', 'Mt. Rainier view', 'a Mt. Rainier view'],
  ['lkw', 'Lake Washington view', 'a Lake Washington view'],
  ['cas', 'Cascades view', 'a Cascades view'],
  ['wtr', 'Lake or creek view', 'a lake or creek view'],
]

// Every possible highlight in the order they are picked (most distinctive first).
export function allHighlights(home = {}) {
  const out = []
  const item = (key, label, phrase = label.toLowerCase()) => out.push({ key, label, phrase })

  const views = VIEWS.filter(([k]) => home.v?.[k] >= 2)
    .sort((a, b) => home.v[b[0]] - home.v[a[0]]) // best view first; the sort is stable
    .slice(0, MAX_VIEWS)
  for (const [k, label, phrase] of views) item('view-' + k, label, phrase)

  if (home.lot >= LARGE_LOT) item('lot', 'Large lot', 'a large lot')
  if (home.reno >= 1900 && home.reno <= new Date().getFullYear()) item('reno', `Renovated ${home.reno}`, `a ${home.reno} renovation`)
  if (home.brick) item('brick', 'Brick or stone', 'a brick or stone exterior')
  if (home.porch >= BIG_PORCH) item('porch', 'Big porch', 'a big porch')
  if (home.deck >= BIG_DECK) item('deck', 'Big deck', 'a big deck')
  if (home.fp >= 2) item('fp', `${home.fp} fireplaces`, `${home.fp} fireplaces`)
  if (home.dl) item('dl', 'Daylight basement', 'a daylight basement')
  if (home.st >= 3) item('st', `${Math.floor(home.st)} stories`, `${Math.floor(home.st)} stories`)
  if (home.gar > 0) item('gar', 'Attached garage', 'an attached garage')
  else if (home.bgar > 0) item('bgar', 'Basement garage', 'a basement garage')
  if (!home.dl && home.bsmt >= FINISHED_BASEMENT) item('bsmt', 'Finished basement', 'a finished basement')
  return out
}

export const homeHighlights = (home, max = MAX_HIGHLIGHTS) => allHighlights(home).slice(0, max)

const ERA_WORDS = {
  'Craftsman era': 'Craftsman-era',
  'Victorian era': 'Victorian-era',
  'Mid-century': 'mid-century',
  'Pre-war': 'pre-war',
  'Late century': 'late-century',
  Modern: 'modern',
}
const TYPE_WORDS = { 'Single-family': 'house', Duplex: 'duplex', Triplex: 'triplex', Townhouse: 'townhouse' }

const joinList = (items) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`)

// "1924 Craftsman-era duplex with a skyline view and a big porch." Null when there is nothing
// to highlight (the era line above already says the rest).
export function highlightLine(home) {
  const picks = homeHighlights(home)
  if (!picks.length) return null
  const era = ERA_WORDS[home.style] ?? ''
  const what = [home.yearBuilt, era, TYPE_WORDS[home.type] ?? 'house'].filter(Boolean).join(' ')
  return `${what} with ${joinList(picks.map((p) => p.phrase))}.`
}
