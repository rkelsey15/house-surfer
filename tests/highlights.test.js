// Home highlights: facts from the county files, up to 3 chips, one sentence.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { highlightFacts } from '../scripts/highlights.mjs'
import { allHighlights, highlightLine, homeHighlights } from '../src/lib/highlights.js'

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8')

test('facts: views of average or better are kept, fair views and zeros are dropped', () => {
  const f = highlightFacts({}, { SeattleSkyline: '3', PugetSound: '1', Olympics: '2', MtRainier: '0', SmallLakeRiverCreek: '4' })
  assert.deepEqual(f.v, { sky: 3, oly: 2, wtr: 4 })
  assert.equal(highlightFacts({}, {}).v, undefined)
})

test('facts: porch adds open and enclosed, fireplaces add all four kinds, empty values are left out', () => {
  const f = highlightFacts(
    { SqFtOpenPorch: '100', SqFtEnclosedPorch: '60', SqFtDeck: '0', FpSingleStory: '1', FpMultiStory: '1', FpFreestanding: '0', FpAdditional: '0', DaylightBasement: 'Y', BrickStone: '100', YrRenovated: '2008', Stories: '2', SqFtGarageAttached: '0' },
    { SqFtLot: '5400' },
  )
  assert.deepEqual(f, { st: 2, lot: 5400, porch: 160, fp: 2, dl: 1, reno: 2008, brick: 1 })
})

test('facts: a county typo of 9 fireplaces is capped, and a little brick trim is not a brick house', () => {
  assert.equal(highlightFacts({ FpSingleStory: '9' }, {}).fp, 5)
  assert.equal(highlightFacts({ BrickStone: '20' }, {}).brick, undefined)
  assert.equal(highlightFacts({ DaylightBasement: 'N' }, {}).dl, undefined)
})

test('facts never carry names, prices, grade, condition or coordinates', () => {
  const src = read('../scripts/highlights.mjs')
  const code = src.replace(/^\/\/.*$/gm, '') // comments may name what we skip
  assert.doesNotMatch(code, /BldgGrade|Condition|SalePrice|Owner|Buyer|Seller|Lat|Lng/)
})

test('chips: a big porch, 2 fireplaces and a skyline view', () => {
  const labels = allHighlights({ v: { sky: 3 }, porch: 200, fp: 2 }).map((h) => h.label)
  assert.deepEqual(labels, ['Skyline view', 'Big porch', '2 fireplaces'])
})

test('chips: thresholds (a small porch, one fireplace and a fair view do not count)', () => {
  assert.deepEqual(allHighlights({ porch: 149, fp: 1, deck: 299, lot: 7199, st: 2.5, bsmt: 399 }), [])
  assert.equal(allHighlights({ porch: 150 })[0].label, 'Big porch')
  assert.equal(allHighlights({ deck: 300 })[0].label, 'Big deck')
  assert.equal(allHighlights({ lot: 7200 })[0].label, 'Large lot')
  assert.equal(allHighlights({ st: 3 })[0].label, '3 stories')
})

test('chips: never more than 3, special things first, at most 2 views', () => {
  const home = { v: { sky: 4, snd: 3, oly: 2, rai: 2 }, lot: 9000, reno: 2010, brick: 1, porch: 300, deck: 400, fp: 3, dl: 1 }
  const picks = homeHighlights(home)
  assert.equal(picks.length, 3)
  assert.deepEqual(picks.map((p) => p.label), ['Skyline view', 'Puget Sound view', 'Large lot'])
  assert.equal(allHighlights(home).filter((h) => h.key.startsWith('view-')).length, 2)
})

test('chips: the better view comes first, there is no Lake Union chip, and a home with nothing special has none', () => {
  assert.equal(allHighlights({ v: { sky: 2, snd: 4 } })[0].label, 'Puget Sound view')
  assert.equal(allHighlights({ v: { wtr: 3 } })[0].label, 'Lake or creek view')
  assert.ok(!JSON.stringify(allHighlights({ v: { wtr: 4, sky: 4, snd: 4 } })).includes('Union'))
  assert.deepEqual(homeHighlights({ beds: 3 }), [])
})

test('the porch chip never claims it is at the front', () => {
  assert.ok(!allHighlights({ porch: 400 })[0].label.toLowerCase().includes('front'))
})

test('sentence: era, type and the chips', () => {
  const line = highlightLine({ yearBuilt: 1924, style: 'Craftsman era', type: 'Duplex', v: { sky: 3 }, porch: 200 })
  assert.equal(line, '1924 Craftsman-era duplex with a skyline view and a big porch.')
  assert.equal(
    highlightLine({ yearBuilt: 1958, style: 'Mid-century', type: 'Single-family', porch: 200, fp: 2, dl: 1 }),
    '1958 mid-century house with a big porch, 2 fireplaces and a daylight basement.',
  )
  assert.equal(highlightLine({ yearBuilt: 2005, style: 'Modern', type: 'Triplex', dl: 1 }), '2005 modern triplex with a daylight basement.')
})

test('sentence: none when there is nothing to say, and it works without a year', () => {
  assert.equal(highlightLine({ yearBuilt: 1924, style: 'Craftsman era', type: 'Duplex' }), null)
  assert.equal(highlightLine({ style: 'Modern', type: 'Single-family', lot: 8000 }), 'modern house with a large lot.')
})

test('home page shows chips under the era line, before the beds row, and keeps the walk block', () => {
  const page = read('../src/screens/HomePage.jsx')
  const era = page.indexOf('typeLine(home)')
  const chips = page.indexOf('hl-chips')
  const facts = page.indexOf('factsLine(home)')
  const walk = page.indexOf('className="walk"')
  assert.ok(era < chips && chips < facts && facts < walk)
  assert.match(page, /hillNote\(home\)/)
})

test('homes.json: only known highlight keys were added, and no house has a price or a name field', () => {
  const homes = JSON.parse(read('../public/data/homes.json'))
  const allowed = new Set(['id', 'neighborhood', 'address', 'lat', 'lng', 'beds', 'baths', 'sqft', 'yearBuilt', 'type', 'units', 'style', 'lastSaleYear', 'walk', 'places', 'hill', 'v', 'st', 'lot', 'porch', 'deck', 'fp', 'bsmt', 'dl', 'gar', 'bgar', 'reno', 'brick'])
  for (const h of homes) for (const k of Object.keys(h)) assert.ok(allowed.has(k), `unexpected field ${k}`)
  const withChip = homes.filter((h) => h.type !== 'Townhouse' && homeHighlights(h).length > 0).length
  assert.ok(withChip > 1000, `only ${withChip} houses get a chip`)
})
