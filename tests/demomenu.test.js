// The "i" demo button: one button, in the header (top right), with a clear name, 44 px.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8')

test('the "i" button is rendered once inside the header, not floating at the bottom', () => {
  const app = read('../src/App.jsx')
  const header = app.slice(app.indexOf('<header className="appbar">'), app.indexOf('</header>'))
  assert.match(header, /<DemoMenu \/>/)
  // The only other use is the sign-up screen (no header there), fixed at the top right.
  assert.equal((app.match(/<DemoMenu/g) || []).length, 2)
  assert.match(app, /<DemoMenu withGuide=\{false\} floating \/>/)
  const css = read('../src/styles.css')
  assert.doesNotMatch(css, /\.demo-menu \{[^}]*bottom:/)
})

test('the button has a clear name and tooltip, and keeps its 44 px size', () => {
  const src = read('../src/components/DemoMenu.jsx')
  assert.match(src, /aria-label="About this demo \/ Start over"/)
  assert.match(src, /title="About this demo \/ Start over"/)
  assert.match(read('../src/styles.css'), /\.demo-info \{ width: 44px; height: 44px;/)
})
