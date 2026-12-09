// The map's chips and the Top screen share one set of rules (src/lib/rules.js). These tests run the
// real stats code on the real sample data and check that the count behind each chip equals the
// Top count for the same rule, with and without ratings and comments from the visitor.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { PIN_FILTERS, passesPinFilter } from '../src/lib/pins.js'
import { CHIP_RULES, chipsMet, isGold, isHot, isMidUp, isUnder, isUnrated, meetsChip } from '../src/lib/rules.js'
import { chipCount, computeStats, pinKind, sampleStats } from '../src/lib/statsCore.js'
import { homeOfTheWeek, hotThisWeek, topRated } from '../src/lib/top.js'

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8')
const homes = JSON.parse(read('../public/data/homes.json')).filter((h) => h.type !== 'Townhouse')
const sample = sampleStats(homes)
const stat = (avg, count, hot = false, week = false) => ({ avg, count, hot, week })

// A visitor who rated 60 homes (all star levels) and commented on 5 of them, all today.
function visitor() {
  const ratings = {}
  const comments = []
  for (let i = 0; i < 60; i++) ratings[homes[i * 37].id] = { stars: (i % 5) + 1, at: new Date().toISOString() }
  for (let i = 0; i < 5; i++) comments.push({ home_id: homes[i * 37].id, created_at: new Date().toISOString(), deleted_at: null })
  return { ratings, comments }
}

test('the definition table: each chip is its rule', () => {
  assert.deepEqual(Object.keys(CHIP_RULES), ['unrated', 'low', 'mid', 'high', 'hot', 'week', 'mine'])
  assert.ok(isUnrated(stat(null, 0)) && !isUnrated(stat(3, 1)))
  assert.ok(isUnder(stat(3.49, 4)) && !isUnder(stat(3.5, 4)) && !isUnder(stat(null, 0)))
  assert.ok(isMidUp(stat(3.5, 1)), '3.5 exactly is "3.5 and up"')
  assert.ok(isMidUp(stat(4.8, 2)), '4.8 from 2 ratings: 3.5 and up, not Gold yet')
  assert.ok(isMidUp(stat(4.49, 9)) && !isMidUp(stat(4.5, 3)), 'at 4.5 from 3 ratings it is Gold, not "3.5 and up"')
  assert.ok(isGold(stat(4.5, 3)) && !isGold(stat(4.5, 2)) && !isGold(stat(4.49, 9)))
  assert.ok(isHot(stat(3, 3, true)) && !isHot(stat(3, 3)))
  assert.ok(meetsChip('week', stat(4, 5, true, true)) && !meetsChip('week', stat(4, 5, true)))
  assert.ok(meetsChip('mine', stat(null, 0), true) && !meetsChip('mine', stat(5, 9, true, true), false))
  assert.ok(!meetsChip('nonsense', stat(5, 9)))
})

test('Unrated, Under 3.5, 3.5 and up and Gold never overlap and cover every home', () => {
  for (const { ratings, comments } of [{ ratings: {}, comments: [] }, visitor()]) {
    const stats = computeStats(homes, sample, ratings, comments)
    let total = 0
    for (const s of stats.values()) {
      const met = ['unrated', 'low', 'mid', 'high'].filter((k) => meetsChip(k, s))
      assert.equal(met.length, 1, JSON.stringify(s))
      total++
    }
    const n = ['unrated', 'low', 'mid', 'high'].reduce((sum, k) => sum + chipCount(k, homes, stats, ratings), 0)
    assert.equal(n, homes.length)
    assert.equal(total, homes.length)
  }
})

test('the count behind each chip equals the Top count for the same rule (Gold = Top rated, Hot = Hot this week, crown = Home of the week)', () => {
  for (const [label, { ratings, comments }] of [['no visitor activity', { ratings: {}, comments: [] }], ['visitor rated 60 and commented on 5', visitor()]]) {
    const stats = computeStats(homes, sample, ratings, comments)
    assert.equal(chipCount('high', homes, stats, ratings), topRated(homes, stats).length, label + ': Gold = Top rated')
    assert.equal(chipCount('hot', homes, stats, ratings), hotThisWeek(homes, stats).length, label + ': Hot = Hot this week')
    assert.equal(chipCount('week', homes, stats, ratings), homeOfTheWeek(homes, stats) ? 1 : 0, label + ': crown = Home of the week')
    assert.equal(chipCount('mine', homes, stats, ratings), Object.keys(ratings).length, label + ': Mine = homes I rated')
  }
})

// The sample data is tuned so a first-time visitor sees a short list of standouts (DECISIONS, Dec 8).
// Was only "more than 100 Gold and Hot"; now the shares are pinned to a band, so a change to
// sampleRating that makes Gold common again (it was 11%, 1,485 homes) fails here.
test('sample data: Gold is 3 to 5% of houses (a few hundred), Hot about 3%, exactly one crown and it is Gold', () => {
  const stats = computeStats(homes, sample, {}, [])
  const n = homes.length
  const gold = chipCount('high', homes, stats)
  const hot = chipCount('hot', homes, stats)
  assert.ok(gold >= 0.03 * n && gold <= 0.05 * n, `Gold ${gold} of ${n} (${((100 * gold) / n).toFixed(1)}%)`)
  assert.ok(gold < 700, 'a few hundred Gold homes at most: ' + gold)
  assert.ok(hot >= 0.02 * n && hot <= 0.04 * n, `Hot ${hot} of ${n}`)
  assert.equal(chipCount('week', homes, stats), 1)
  const crown = homeOfTheWeek(homes, stats)
  assert.ok(isGold(crown.stat), 'the crown home is Gold')
  // About 1 in 4 houses has no sample ratings (unchanged by the new spread).
  const unrated = chipCount('unrated', homes, stats)
  assert.ok(unrated >= 0.22 * n && unrated <= 0.28 * n, 'Unrated ' + unrated)
})

test('sample data: every neighborhood has Gold and Hot homes, and averages bunch in the middle', () => {
  const stats = computeStats(homes, sample, {}, [])
  for (const hood of ['Queen Anne', 'Magnolia', 'Fremont']) {
    const inHood = homes.filter((h) => h.neighborhood === hood)
    assert.ok(inHood.some((h) => isGold(stats.get(h.id))), hood + ': Gold')
    assert.ok(inHood.some((h) => isHot(stats.get(h.id))), hood + ': Hot')
  }
  // Bell-shaped, not flat: far more homes average 3.5 to 4.0 than 4.5 or more.
  const avgs = [...stats.values()].filter((s) => s.count).map((s) => s.avg)
  const middle = avgs.filter((a) => a >= 3.5 && a < 4).length
  const top = avgs.filter((a) => a >= 4.5).length
  assert.ok(middle > 5 * top, `3.5 to 4.0: ${middle}, 4.5+: ${top}`)
  assert.ok(Math.min(...avgs) >= 2.5 && Math.max(...avgs) <= 4.8, 'averages stay in 2.5 to 4.8')
})

test('the map List filtered to one chip lists exactly the homes Top counts for it', () => {
  const { ratings, comments } = visitor()
  const stats = computeStats(homes, sample, ratings, comments)
  const ids = (key) => new Set(homes.filter((h) => passesPinFilter(stats.get(h.id), [key], !!ratings[h.id])).map((h) => h.id))
  assert.deepEqual(ids('high'), new Set(topRated(homes, stats).map((r) => r.home.id)))
  assert.deepEqual(ids('hot'), new Set(hotThisWeek(homes, stats).map((r) => r.home.id)))
  assert.deepEqual(ids('week'), new Set([homeOfTheWeek(homes, stats).home.id]))
})

test('the crown home shows under every chip whose rule it meets (Gold and Hot too), but only if it meets the rule', () => {
  const stats = computeStats(homes, sample, {}, [])
  const crown = homeOfTheWeek(homes, stats)
  assert.ok(crown, 'the sample data has a Home of the week')
  const met = chipsMet(crown.stat)
  assert.ok(met.includes('week') && met.includes('hot'))
  assert.equal(met.includes('high'), isGold(crown.stat), 'Gold exactly when it meets the gold rule')
  assert.ok(crown.stat.avg >= 4.5 && crown.stat.count >= 3 && met.includes('high'), 'in the sample data the crown home is Gold')
  assert.ok(passesPinFilter(crown.stat, ['high']) && passesPinFilter(crown.stat, ['hot']) && passesPinFilter(crown.stat, ['week']))
  // A crown home that is not 4.5+ shows under 3.5 and up, Hot and Home of the week, not Gold.
  const modest = stat(4.0, 5, true, true)
  assert.deepEqual(chipsMet(modest), ['mid', 'hot', 'week'])
})

test('the pin picture is still one per home, by priority: crown, gold, 3.5 and up, under 3.5, unrated', () => {
  assert.equal(pinKind(stat(4.0, 5, true, true)), 'week')
  assert.equal(pinKind(stat(4.6, 5, true)), 'high')
  assert.equal(pinKind(stat(4.8, 2)), 'mid')
  assert.equal(pinKind(stat(3.5, 4)), 'mid')
  assert.equal(pinKind(stat(3.4, 4)), 'low')
  assert.equal(pinKind(stat(null, 0)), 'unrated')
})

test('rating a home changes its chips at once: a new rating can make a home "3.5 and up" or Mine', () => {
  const h = homes.find((x) => sample.get(x.id).count === 0) // no sample ratings
  const before = computeStats(homes, sample, {}, []).get(h.id)
  assert.ok(isUnrated(before))
  const ratings = { [h.id]: { stars: 4, at: new Date().toISOString() } }
  const after = computeStats(homes, sample, ratings, []).get(h.id)
  assert.deepEqual(chipsMet(after, true), ['mid', 'mine'])
})

test('Top and the map use the shared rules, not their own copies', () => {
  const top = read('../src/lib/top.js')
  assert.ok(top.includes("from './rules.js'") && /isGold\(stat\)/.test(top) && /isHot\(stat\)/.test(top) && /isWeek\(stat\)/.test(top))
  const map = read('../src/screens/MapScreen.jsx')
  assert.ok(/isGold\(s\)/.test(map) && /isUnrated\(s\)/.test(map), 'the Top rated and Unrated buttons use the rules')
  assert.ok(!/pinKind\(s\)\)\)? return/.test(map) && !/passesPinFilter\(pinKind/.test(map), 'filtering does not go through the pin picture')
  assert.ok(!/GOLD_MIN\b/.test(top), 'no copy of the gold numbers in top.js')
})

test('Top has "See all (N)" for Hot this week and Top rated, with N from the same lists the chips count', () => {
  const src = read('../src/screens/Top.jsx')
  assert.ok(src.includes("seeAll={{ chip: 'hot', filter: 'all', n: hotAll.length }}"), 'Hot this week')
  assert.ok(src.includes("seeAll={{ chip: 'high', filter: 'top', n: top.length }}"), 'Top rated')
  assert.ok(src.includes('See all ({seeAll.n.toLocaleString'))
  assert.ok(src.includes("openMapWith(seeAll.chip, seeAll.filter)"))
  const intent = read('../src/lib/mapIntent.js')
  assert.ok(intent.includes("writeJSON('hs.map_pins', [chip])") && intent.includes("view: 'list'"))
})

test('every chip rule shown on screen is written in the PRD table (words and rules match)', () => {
  const prd = read('../docs/01-prd.md')
  for (const f of PIN_FILTERS) {
    assert.ok(prd.includes(`| ${f.label} |`) && prd.includes(f.rule), `PRD table: ${f.label}`)
  }
})
