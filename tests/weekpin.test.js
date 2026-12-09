// The Home of the week pin is easy to spot: bigger than every other pin, a white halo, painted on
// top, same diamond and crown. The flame on hot homes is a little bigger. Chips stay 44 px.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { CROWN_SIZE, PIN_COLORS, PIN_FILTERS, WEEK_HALO, flameSize, paintOrder, pinShape, pinStyle, shapePoints, weekPinRadius } from '../src/lib/pins.js'

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8')
const ZOOM_RADII = [3, 4, 6, 8] // pinRadius in MapScreen.jsx: zoom 14 and out, 15, 16, 17 and in

// How far a pin reaches from its center: the shape's furthest corner (circles: the radius).
const reach = (kind, r) => {
  const s = pinStyle(kind, r)
  const pts = shapePoints(pinShape(kind), s.radius + (s.halo ?? 0))
  return pts.length ? Math.max(...pts.map(([x, y]) => Math.hypot(x, y))) : s.radius
}

test('the week pin keeps its diamond and purple, and gets a white halo', () => {
  assert.equal(pinShape('week'), 'diamond')
  const s = pinStyle('week', 4)
  assert.equal(s.fillColor, PIN_COLORS.week)
  assert.equal(s.color, '#ffffff')
  assert.ok(s.halo === WEEK_HALO && WEEK_HALO >= 2, 'halo')
})

test('the week pin is at least 1.75 times the size and at least 7 px at every zoom, and bigger than any other pin', () => {
  for (const r of ZOOM_RADII) {
    assert.ok(weekPinRadius(r) >= 7 && weekPinRadius(r) >= 1.75 * r - 0.5, `radius ${r}: ${weekPinRadius(r)}`)
    assert.equal(pinStyle('week', r).radius, weekPinRadius(r))
    for (const kind of ['unrated', 'low', 'mid', 'high']) {
      assert.ok(reach('week', r) > 1.5 * reach(kind, r), `${kind} at radius ${r}: ${reach(kind, r).toFixed(1)} vs week ${reach('week', r).toFixed(1)}`)
    }
  }
})

test('the week home is painted last, on top of every other pin, and no home is lost', () => {
  const homes = ['a', 'b', 'c', 'd'].map((id) => ({ id }))
  const stats = new Map(homes.map((h) => [h.id, { week: h.id === 'b' }]))
  const order = paintOrder(homes, stats)
  assert.deepEqual(order.map((h) => h.id), ['a', 'c', 'd', 'b'])
  const none = new Map(homes.map((h) => [h.id, { week: false }]))
  assert.deepEqual(paintOrder(homes, none), homes, 'no crown home: order unchanged')
  const src = read('../src/screens/MapScreen.jsx')
  assert.ok(/for \(const h of paintOrder\(homes, stats\)\)/.test(src), 'PinLayer paints in that order')
  assert.ok(/if \(halo\)/.test(src) && /_updateBounds\(\)/.test(src), 'the halo is drawn and fits in the redraw box')
})

test('the crown shows at every zoom, above other badges; flames are a little bigger than before', () => {
  assert.ok(CROWN_SIZE > 26, 'crown was 26 px')
  assert.ok(flameSize(15) > 14 && flameSize(17) > 18, 'flame was 14 and 18 px')
  assert.ok(flameSize(15) <= 20 && flameSize(19) <= 24, 'still a small badge')
  const src = read('../src/screens/MapScreen.jsx')
  assert.ok(!/zoom >= 15 &&\s*filtered\.map/.test(src), 'the crown is no longer hidden below zoom 15')
  assert.ok(/if \(!s\.hot \|\| zoom < 15\) return null/.test(src), 'flames still only from zoom 15')
  assert.ok(/zIndexOffset=\{1000\}/.test(src), 'crown above the flames')
})

test('the Home of the week chip keeps its name and crown, and every chip stays 44 px tall', () => {
  const week = PIN_FILTERS.find((f) => f.key === 'week')
  assert.equal(week.name, 'Home of the week')
  assert.equal(week.badge, 'crown')
  assert.equal(week.kind, 'week')
  const css = read('../src/styles.css')
  assert.ok(/\n\.chip \{[^}]*min-height: 44px/.test(css), '.chip min-height 44px')
  assert.ok(/\.legend-badge \{ width: 13px; height: 13px;/.test(css), 'the flame and crown inside the chips are unchanged')
})
