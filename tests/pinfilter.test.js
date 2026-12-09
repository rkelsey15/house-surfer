// The map's filter chips: which homes pass, what is remembered, what a screen reader says.
// The rules themselves are in src/lib/rules.js; tests/chips.test.js checks them against Top.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { DEFAULT_PIN_FILTER, PIN_FILTERS, PIN_FILTER_KEYS, SAVED_HIDDEN_TEXT, cleanPinFilter, isDefaultPinFilter, passesPinFilter, pinFilterName, ratedButHidden } from '../src/lib/pins.js'

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8')

// A home's stats: average, number of ratings, hot, crown.
const stat = (avg, count, hot = false, week = false) => ({ avg, count, hot, week })
const UNRATED = stat(null, 0)
const LOW = stat(3.0, 6)
const MID = stat(4.0, 5)
const MID_FEW = stat(4.8, 2) // 4.8 from 2 ratings: 3.5 and up, not Gold yet
const GOLD = stat(4.6, 5)
const HOT_LOW = stat(3.0, 6, true)
const CROWN = stat(4.75, 8, true, true)
const EVERY_KIND = [UNRATED, LOW, MID, MID_FEW, GOLD, HOT_LOW, CROWN]

test('all chips on shows every home', () => {
  for (const s of EVERY_KIND) assert.ok(passesPinFilter(s, PIN_FILTER_KEYS), JSON.stringify(s))
})

test('none shows nothing, even for a home you rated', () => {
  for (const s of EVERY_KIND) {
    assert.ok(!passesPinFilter(s, []))
    assert.ok(!passesPinFilter(s, [], true))
  }
})

test('each chip shows exactly the homes that meet its rule', () => {
  const only = (key, s, mine = false) => passesPinFilter(s, [key], mine)
  assert.deepEqual(EVERY_KIND.filter((s) => only('unrated', s)), [UNRATED])
  assert.deepEqual(EVERY_KIND.filter((s) => only('low', s)), [LOW, HOT_LOW])
  assert.deepEqual(EVERY_KIND.filter((s) => only('mid', s)), [MID, MID_FEW])
  assert.deepEqual(EVERY_KIND.filter((s) => only('high', s)), [GOLD, CROWN])
  assert.deepEqual(EVERY_KIND.filter((s) => only('hot', s)), [HOT_LOW, CROWN])
  assert.deepEqual(EVERY_KIND.filter((s) => only('week', s)), [CROWN])
  assert.deepEqual(EVERY_KIND.filter((s) => only('mine', s)), [])
  assert.deepEqual(EVERY_KIND.filter((s) => only('mine', s, true)), EVERY_KIND)
})

test('with several chips on, a home shows when it meets any one of them', () => {
  assert.ok(passesPinFilter(HOT_LOW, ['high', 'hot']))
  assert.ok(passesPinFilter(GOLD, ['high', 'hot']))
  assert.ok(!passesPinFilter(MID, ['high', 'hot']))
})

test('the saved choice is cleaned: unknown keys dropped, bad data means the default (top homes)', () => {
  assert.deepEqual(cleanPinFilter(['high', 'nonsense']), ['high'])
  assert.deepEqual(cleanPinFilter([]), [])
  assert.deepEqual(cleanPinFilter(null), DEFAULT_PIN_FILTER)
  assert.deepEqual(cleanPinFilter('x'), DEFAULT_PIN_FILTER)
  assert.deepEqual(cleanPinFilter(PIN_FILTER_KEYS), PIN_FILTER_KEYS)
})

test('a choice saved before the Mine chip existed is kept as it was, with Mine off', () => {
  const oldAll = ['unrated', 'low', 'mid', 'high', 'hot', 'week']
  assert.deepEqual(cleanPinFilter(oldAll), oldAll)
  assert.ok(!cleanPinFilter(oldAll).includes('mine'))
  assert.deepEqual(cleanPinFilter(['mid', 'high']), ['mid', 'high'])
  assert.deepEqual(cleanPinFilter(DEFAULT_PIN_FILTER), DEFAULT_PIN_FILTER)
  assert.deepEqual(cleanPinFilter(['mine', 'high']), ['high', 'mine'], 'a saved Mine is kept')
})

test('chip names say the state, and contain the visible label', () => {
  const gold = PIN_FILTERS.find((f) => f.key === 'high')
  assert.equal(pinFilterName(gold, true), 'Gold homes, shown')
  assert.equal(pinFilterName(gold, false), 'Gold homes, hidden')
  for (const f of PIN_FILTERS) assert.ok(f.name.toLowerCase().includes(f.label.toLowerCase()), f.label)
})

test('"3.5 to 4.4" is gone: the chip says "3.5 and up" everywhere', () => {
  const mid = PIN_FILTERS.find((f) => f.key === 'mid')
  assert.equal(mid.label, '3.5 and up')
  assert.equal(mid.name, 'Homes rated 3.5 and up')
  assert.equal(pinFilterName(mid, true), 'Homes rated 3.5 and up, shown')
  for (const f of PIN_FILTERS) assert.ok(!/4\.4/.test(f.label + f.name + f.rule), f.key)
  for (const file of ['../src/screens/MapScreen.jsx', '../src/lib/pins.js', '../src/lib/homeStats.js', '../src/lib/rules.js']) assert.ok(!/3\.5 to 4\.4/.test(read(file)), file)
})

test('the chips are Unrated, Under 3.5, 3.5 and up, Gold, Hot, Home of the week, Mine, in that order', () => {
  assert.deepEqual(PIN_FILTERS.map((f) => f.label), ['Unrated', 'Under 3.5', '3.5 and up', 'Gold', 'Hot', 'Home of the week', 'Mine'])
  assert.deepEqual(PIN_FILTER_KEYS, ['unrated', 'low', 'mid', 'high', 'hot', 'week', 'mine'])
})

test('every chip has a one-line rule, and the Hot one reads as asked', () => {
  for (const f of PIN_FILTERS) {
    assert.ok(f.rule && f.rule.length > 8 && f.rule.length <= 80, f.key)
    assert.ok(!f.rule.includes('\n'))
  }
  assert.equal(`Hot: ${PIN_FILTERS.find((f) => f.key === 'hot').rule}`, 'Hot: 2 or more ratings or comments in the last 7 days.')
})

test('each rule is shown for the chip last tapped or focused, and read once by a screen reader (live region, no describedby)', () => {
  const src = read('../src/screens/MapScreen.jsx')
  assert.ok(!src.includes('aria-describedby'), 'no describedby: the live region is the one spoken copy')
  assert.ok(src.includes('onFocus={() => setRuleKey(f.key)}'), 'keyboard focus shows the rule')
  assert.ok(!src.includes('onMouseEnter'), 'hover does not change the line (it follows tap and focus only)')
  assert.ok(/onClick=\{\(\) => \{\s*toggle\(f\.key\)\s*setRuleKey\(f\.key\)/.test(src), 'a tap shows the rule')
})

test('the Mine chip is off by default, has a screen reader name, and shows only homes you rated', () => {
  const mine = PIN_FILTERS.find((f) => f.key === 'mine')
  assert.ok(!DEFAULT_PIN_FILTER.includes('mine'))
  assert.equal(pinFilterName(mine, false), 'Mine, homes I rated, hidden')
  assert.equal(pinFilterName(mine, true), 'Mine, homes I rated, shown')
  assert.ok(passesPinFilter(LOW, ['mine'], true))
  assert.ok(!passesPinFilter(LOW, ['mine'], false))
  assert.ok(passesPinFilter(UNRATED, ['mine'], true), 'a home you rated passes Mine whatever its average')
})

test('the map starts on the standout homes: Gold, Hot and Home of the week', () => {
  assert.deepEqual([...DEFAULT_PIN_FILTER].sort(), ['high', 'hot', 'week'])
  assert.ok(isDefaultPinFilter(['week', 'hot', 'high']))
  assert.ok(!isDefaultPinFilter(PIN_FILTER_KEYS))
  assert.ok(!isDefaultPinFilter([]))
  const on = DEFAULT_PIN_FILTER
  assert.ok(passesPinFilter(GOLD, on))
  assert.ok(passesPinFilter(CROWN, on))
  assert.ok(passesPinFilter(HOT_LOW, on), 'hot homes show')
  assert.ok(!passesPinFilter(UNRATED, on))
  assert.ok(!passesPinFilter(MID, on))
})

test('there is no exception for homes you rated: they are hidden like any other unless a chip they meet is on', () => {
  assert.ok(!passesPinFilter(LOW, DEFAULT_PIN_FILTER, true), 'rated, under 3.5, not hot: hidden by the default chips')
  assert.ok(!passesPinFilter(UNRATED, ['high'], true))
  assert.ok(passesPinFilter(LOW, [...DEFAULT_PIN_FILTER, 'mine'], true), 'turn Mine on and it shows')
  assert.ok(passesPinFilter(LOW, ['low'], true), 'or turn on a chip it meets')
  assert.ok(!/mine\s*&&\s*on\.length/.test(read('../src/lib/pins.js')), 'the old exception is gone from the code')
})

test('"Saved. Turn on Mine to see your rated homes." shows only when you rated a home the chips hide', () => {
  assert.equal(SAVED_HIDDEN_TEXT, 'Saved. Turn on Mine to see your rated homes.')
  assert.ok(ratedButHidden(LOW, DEFAULT_PIN_FILTER, true))
  assert.ok(!ratedButHidden(LOW, [...DEFAULT_PIN_FILTER, 'mine'], true), 'Mine is on')
  assert.ok(!ratedButHidden(GOLD, DEFAULT_PIN_FILTER, true), 'Gold is on, so it is visible anyway')
  assert.ok(!ratedButHidden(LOW, DEFAULT_PIN_FILTER, false), 'not rated')
  assert.ok(!ratedButHidden(LOW, ['low'], true), 'a chip it meets is on')
  assert.ok(ratedButHidden(LOW, [], true), 'None hides everything')
  for (const f of ['../src/screens/HomePage.jsx', '../src/screens/Surf.jsx']) {
    const src = read(f)
    assert.ok(src.includes('SAVED_HIDDEN_TEXT') && src.includes('useRatedHidden'), f)
  }
})

test('the default shows 30 or more homes in the real data (so the map is not empty), but under 10% (not a wall of stars)', async () => {
  const { sampleStats, computeStats } = await import('../src/lib/statsCore.js')
  const homes = JSON.parse(read('../public/data/homes.json')).filter((h) => h.type !== 'Townhouse')
  const stats = computeStats(homes, sampleStats(homes), {}, [])
  const n = homes.filter((h) => passesPinFilter(stats.get(h.id), DEFAULT_PIN_FILTER)).length
  assert.ok(n >= 30, 'default homes: ' + n)
  assert.ok(n < 0.1 * homes.length, `default homes: ${n} of ${homes.length}`)
})
