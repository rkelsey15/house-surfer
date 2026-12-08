// Run with: npm test
// Neighborhoods: every home carries one, the app reads it from the home (never hard-coded), and
// the map's opening view covers all of them.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { typeLine } from '../src/lib/format.js'
import { MAP_START_CENTER, listNames, mapStartZoom, neighborhoodNames } from '../src/lib/neighborhood.js'

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8')
const homes = JSON.parse(read('../public/data/homes.json'))

test('every home has one of the three neighborhoods, and each has houses', () => {
  const known = new Set(['Queen Anne', 'Magnolia', 'Fremont'])
  assert.ok(homes.every((h) => known.has(h.neighborhood)))
  const houses = homes.filter((h) => h.type !== 'Townhouse')
  for (const name of known) assert.ok(houses.some((h) => h.neighborhood === name), `${name} has no houses`)
})

test('ids stay unique and no home carries a name or a price field', () => {
  assert.equal(new Set(homes.map((h) => h.id)).size, homes.length)
  for (const h of homes) for (const k of Object.keys(h)) assert.ok(!/owner|name|price|resident/i.test(k), `field ${k}`)
})

test('names are listed A to Z and read like a sentence', () => {
  assert.deepEqual(neighborhoodNames(homes), ['Fremont', 'Magnolia', 'Queen Anne'])
  assert.equal(listNames(['Fremont', 'Magnolia', 'Queen Anne']), 'Fremont, Magnolia and Queen Anne')
  assert.equal(listNames(['Fremont', 'Magnolia']), 'Fremont and Magnolia')
  assert.equal(listNames(['Fremont']), 'Fremont')
  assert.equal(listNames([]), '')
})

test('the label under an address starts with the home\'s own neighborhood', () => {
  const base = { type: 'Single-family', style: 'Craftsman era' }
  assert.equal(typeLine({ ...base, neighborhood: 'Fremont' }), 'Fremont · Craftsman era')
  assert.equal(typeLine({ ...base, type: 'Duplex', neighborhood: 'Magnolia' }), 'Magnolia · Duplex · Craftsman era')
  assert.equal(typeLine(base), 'Craftsman era') // an old data file without the field still works
})

test('the map opens in the middle of every neighborhood, one zoom further out on phones', () => {
  const houses = homes.filter((h) => h.type !== 'Townhouse')
  const lats = houses.map((h) => h.lat)
  const lngs = houses.map((h) => h.lng)
  assert.ok(MAP_START_CENTER[0] > Math.min(...lats) && MAP_START_CENTER[0] < Math.max(...lats))
  assert.ok(MAP_START_CENTER[1] > Math.min(...lngs) && MAP_START_CENTER[1] < Math.max(...lngs))
  assert.equal(mapStartZoom(390), 12)
  assert.equal(mapStartZoom(1280), 13)
})

test('no screen hard-codes a neighborhood name or the old Queen Anne map centre', () => {
  for (const f of ['MapScreen.jsx', 'Snap.jsx', 'Profile.jsx', 'HomePage.jsx', 'Surf.jsx', 'Top.jsx', 'Credits.jsx']) {
    const src = read(`../src/screens/${f}`)
    assert.ok(!/Queen Anne|Magnolia|Fremont|QUEEN_ANNE/.test(src), `${f} names a neighborhood`)
  }
})
