// The rule line under the map chips: the words, the pill look, the contrast, the flash and the screen reader wiring.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { contrastRatio, parseHex } from '../src/lib/contrast.js'
import { PIN_FILTERS, ruleLine } from '../src/lib/pins.js'

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8')
const css = read('../src/styles.css')
const map = read('../src/screens/MapScreen.jsx')
const chip = (key) => PIN_FILTERS.find((f) => f.key === key)

test('the line starts with the chip name and its state, then the rule', () => {
  assert.equal(ruleLine(chip('unrated'), false).text, 'Unrated, off: no ratings yet.')
  assert.equal(ruleLine(chip('high'), true).text, 'Gold, on: average 4.5 or more from at least 3 ratings.')
  assert.equal(ruleLine(chip('hot'), true).text, 'Hot, on: 2 or more ratings or comments in the last 7 days.')
  assert.equal(ruleLine(chip('high'), true).lead, 'Gold, on:')
  for (const f of PIN_FILTERS) {
    for (const isOn of [true, false]) {
      const l = ruleLine(f, isOn)
      assert.ok(l.text.startsWith(`${f.label}, ${isOn ? 'on' : 'off'}: `), f.key)
      assert.equal(l.text.toLowerCase().slice(l.lead.length + 1), f.rule.toLowerCase(), 'same words as the rule in the PRD table: ' + f.key)
    }
  }
})

test('the line follows the live on/off state, and the lead is bold', () => {
  assert.ok(map.includes('on.includes(active.key)'), 'state comes from the current choice (so All and None update it)')
  assert.ok(/<strong>\{line\.lead\}<\/strong>/.test(map))
})

function tokens(marker) {
  const start = css.indexOf(marker)
  const block = css.slice(css.indexOf('{', start) + 1, css.indexOf('}', start))
  return Object.fromEntries([...block.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{3,6})/g)].map((m) => [m[1], m[2]]))
}
const mix = (a, b, pct) => '#' + parseHex(a).map((v, i) => Math.round((v * pct + parseHex(b)[i] * (100 - pct)) / 100).toString(16).padStart(2, '0')).join('')

test('pill text is at least 4.5:1 on its tint and on the flash color, light and dark', () => {
  const themes = { light: tokens(':root {'), dark: tokens(":root[data-theme='dark']") }
  for (const [name, t] of Object.entries(themes)) {
    for (const [fg, bg] of [['ink', 'brand-soft'], ['ink', 'coral-soft'], ['muted', 'surface']]) {
      assert.ok(contrastRatio(t[fg], t[bg]) >= 4.5, `${name} ${fg} on ${bg}`)
    }
    for (const accent of ['brand', 'coral']) {
      assert.ok(contrastRatio(t.ink, mix(t[accent], t.surface, 38)) >= 4.5, `${name} ink on flash ${accent}`)
    }
  }
  assert.ok(css.includes('color-mix(in srgb, var(--brand) 38%, var(--surface))') && css.includes('color-mix(in srgb, var(--coral) 38%, var(--surface))'), 'the test mirrors the 38% mix in the CSS')
})

test('pill: at least 14px, teal for on and coral for off, a 600 ms flash, none for reduced motion', () => {
  const rule = (sel) => css.match(new RegExp(sel.replace(/[.]/g, '\\.') + ' \\{([^}]*)\\}'))[1]
  assert.ok(Number(/font-size:\s*(\d+)px/.exec(rule('.pinrule'))[1]) >= 14)
  assert.ok(/border:\s*2px solid/.test(rule('.pinrule')))
  assert.ok(rule('.pinrule.is-on').includes('var(--brand-soft)') && rule('.pinrule.is-on').includes('border-color: var(--brand)'))
  assert.ok(rule('.pinrule.is-off').includes('var(--coral-soft)') && rule('.pinrule.is-off').includes('border-color: var(--coral)'))
  assert.ok(/animation:\s*pinrule-flash 600ms/.test(rule('.pinrule.flash')))
  assert.ok(/prefers-reduced-motion: reduce\) \{ \.pinrule\.flash \{ animation: none; \} \}/.test(css))
})

test('flash replays when the text changes (key = text), and the box has a fixed minimum size', () => {
  assert.ok(map.includes('key={line.text}'))
  assert.ok(/\.pinrule \{[^}]*min-height: 60px/.test(css) && /\.pinrule \{ flex: 1 0 100%; margin-top: 0; min-height: 40px; \}/.test(css))
})

test('screen readers: the pill is hidden while it shows a rule, and one polite live region says it once', () => {
  assert.ok(/className=\{'pinrule flash[^>]*aria-hidden="true"/s.test(map))
  assert.equal((map.match(/role="status" aria-live="polite" aria-atomic="true"/g) || []).length, 1)
  assert.ok(map.includes('{line ? line.text : \'\'}'))
})
