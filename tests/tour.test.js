// The "Watch the 53-second tour" video: a button on the sign-up screen and in the "i" menu opens a
// modal dialog with the video. Nothing downloads until Play, no autoplay, base-path-safe URLs.
// The words and the video attributes live in src/lib/tour.js (plain JS) so this runs the real code;
// the dialog and the two buttons are checked in their source (tests cannot import .jsx), and the
// real behaviour (focus, Esc, Tab, what downloads and when) was checked in headless Edge.
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { TOUR_ARIA_LABEL, TOUR_LABEL, TOUR_NOTE, TOUR_SUMMARY, TOUR_TITLE, tourNext, tourUrls, tourVideoProps } from '../src/lib/tour.js'

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8')
const dialog = read('../src/components/TourDialog.jsx')
const VIDEO = dialog.indexOf('<video className="tour-video"') // the element, not the word in a comment
const css = read('../src/styles.css')

test('the words are exactly as asked', () => {
  assert.equal(TOUR_LABEL, 'Watch the 53-second tour')
  assert.equal(TOUR_NOTE, 'Tour recorded Dec 2026. The app uses sample data.')
  assert.equal(TOUR_SUMMARY, 'Shows: sign-up, rating a home on Surf, map filters and the Gold rule line, Top, and badges. Captions are in the video.')
  assert.ok(TOUR_ARIA_LABEL.length > 0)
})

test('the dialog opens, and closes with Esc, the Close button or the backdrop', () => {
  assert.equal(tourNext(false, 'open'), true)
  assert.equal(tourNext(true, 'escape'), false, 'Esc closes')
  assert.equal(tourNext(true, 'close'), false, 'Close button closes')
  assert.equal(tourNext(true, 'backdrop'), false, 'a tap on the backdrop closes')
  assert.equal(tourNext(false, 'escape'), false, 'Esc on a closed dialog does nothing')
  assert.equal(tourNext(true, 'something else'), true, 'other events change nothing')
  // The dialog component sends exactly those events.
  assert.match(dialog, /onCancel=\{\(e\) => \{\s*e\.preventDefault\(\)\s*send\('escape'\)/, 'Esc (the native cancel event)')
  assert.match(dialog, /onClick=\{\(\) => send\('close'\)\}/, 'Close button')
  assert.match(dialog, /e\.target === e\.currentTarget && send\('backdrop'\)/, 'backdrop')
  assert.match(dialog, /const send = \(event\) => onChange\(tourNext\(open, event\)\)/)
})

test('the video has preload="none", native controls, a poster and NO autoplay', () => {
  const p = tourVideoProps('/house-surfer/')
  assert.equal(p.preload, 'none')
  assert.equal(p.controls, true)
  assert.match(p.poster, /tour-poster\.jpg$/)
  assert.match(p.src, /tour\.mp4$/)
  for (const key of Object.keys(p)) assert.ok(!/^autoplay$/i.test(key), 'no autoplay prop: ' + key)
  assert.ok(!p.autoPlay && !p.autoplay)
  // The element is a normal <video> that takes exactly those props, and nothing sets autoplay.
  assert.match(dialog, /<video className="tour-video" \{\.\.\.tourVideoProps\(import\.meta\.env\.BASE_URL\)\}>/)
  assert.doesNotMatch(dialog, /autoPlay\b/)
  assert.doesNotMatch(dialog, /\.play\(\)/, 'nothing starts it from code')
})

test('the video is only on the page while the dialog is open (so nothing downloads at page load)', () => {
  assert.ok(dialog.indexOf('if (!open) return null') !== -1)
  assert.ok(VIDEO !== -1 && dialog.indexOf('if (!open) return null') < VIDEO, 'the early return comes before the video')
  // The files are not imported into the app code (which would put them in the bundle or preload them).
  for (const f of ['../src/App.jsx', '../src/screens/Signup.jsx', '../src/components/DemoMenu.jsx', '../src/components/TourDialog.jsx', '../src/main.jsx']) {
    assert.doesNotMatch(read(f), /import[^\n]*(tour\.mp4|tour-poster)/, f)
  }
  assert.doesNotMatch(read('../index.html'), /media\/tour|rel="preload"/)
})

test('URLs follow the base path (the site is served at /house-surfer/), never a leading slash', () => {
  assert.deepEqual(tourUrls('/house-surfer/'), { video: '/house-surfer/media/tour.mp4', poster: '/house-surfer/media/tour-poster.jpg' })
  assert.equal(tourUrls('./').video, './media/tour.mp4')
  assert.match(dialog, /import\.meta\.env\.BASE_URL/)
  assert.doesNotMatch(read('../src/lib/tour.js'), /['"`]\/media\//, 'no hard-coded /media/')
  assert.doesNotMatch(dialog, /['"`]\/media\//)
})

test('the media files are in the repo folder, and nothing else heavy is: one video, one small JPEG poster', () => {
  for (const f of ['../public/media/tour.mp4', '../public/media/tour-poster.jpg']) {
    assert.ok(existsSync(new URL(f, import.meta.url)), f)
    assert.ok(statSync(new URL(f, import.meta.url)).size > 10_000, f)
  }
  // The video is small enough to load on a phone (the first version was 10.6 MB; this one is 1.8 MB).
  const video = statSync(new URL('../public/media/tour.mp4', import.meta.url)).size
  assert.ok(video < 3_000_000, 'the video is ' + video + ' bytes; keep it under 3 MB (re-encode it smaller)')
  // The poster is a JPEG (a PNG of the same picture was 838 KB; this one is about 63 KB).
  const poster = readFileSync(new URL('../public/media/tour-poster.jpg', import.meta.url))
  assert.deepEqual([poster[0], poster[1]], [0xff, 0xd8], 'a real JPEG')
  assert.ok(poster.length < 150_000, 'poster is ' + poster.length + ' bytes')
  // No leftover copies: public/media holds exactly these two files, so the build never ships extras.
  assert.deepEqual(readdirSync(new URL('../public/media/', import.meta.url)).sort(), ['tour-poster.jpg', 'tour.mp4'])
  assert.ok(!existsSync(new URL('../public/media/tour-poster.png', import.meta.url)), 'the old PNG poster is gone')
})

test('the label says 53 seconds, which is how long the video is (the old "1 minute" rounded it up by 7 seconds)', () => {
  assert.match(TOUR_LABEL, /53-second/)
  assert.doesNotMatch(TOUR_LABEL + TOUR_TITLE + TOUR_ARIA_LABEL, /1 minute|one minute/i)
  for (const f of ['../src/screens/Signup.jsx', '../src/components/DemoMenu.jsx']) assert.match(read(f), /\{TOUR_LABEL\}/, f + ' uses the one label')
})

test('accessibility: a modal dialog with a name, a visible 44 px Close button, focus in and back, a text summary', () => {
  assert.match(dialog, /<dialog\b/)
  assert.match(dialog, /role="dialog"/)
  assert.match(dialog, /aria-label=\{TOUR_ARIA_LABEL\}/)
  assert.match(dialog, /dialog\.showModal\(\)/, 'modal: the page behind is inert and Tab stays inside')
  assert.match(dialog, /returnFocusRef\?\.current\?\.focus\(\)/, 'focus returns to the button')
  // Close is the first thing in the dialog (it gets the focus when it opens), is visible text, and is a .btn (44 px).
  assert.match(dialog, /<\/span>Close\s*<\/button>/, 'the word Close is visible')
  assert.ok(dialog.indexOf('className="btn tour-close"') < VIDEO, 'Close comes before the video')
  assert.match(dialog, /className="btn tour-close"/)
  assert.match(css, /\n\.btn \{[^}]*min-height: 44px/)
  assert.match(dialog, /\{TOUR_SUMMARY\}<\/p>/, 'the summary is text under the video')
  assert.match(dialog, /\{TOUR_NOTE\}/)
  assert.ok(dialog.indexOf('{TOUR_SUMMARY}</p>') > VIDEO && dialog.indexOf('{TOUR_NOTE}') > dialog.indexOf('{TOUR_SUMMARY}</p>'), 'video, then summary, then the date note')
})

test('layout: the browser centers the dialog (the global margin reset would remove it), no motion, fits a phone and a laptop', () => {
  const block = css.slice(css.indexOf('The 53-second tour'))
  assert.match(block, /\.tour-dialog \{ margin: auto;/, 'the global `* { margin: 0 }` would pin it to the corner')
  assert.match(block, /width: min\(92vw, 460px\)/)
  assert.match(block, /max-height: calc\(100dvh - 24px\)/)
  assert.match(block, /\.tour-video \{[^}]*max-width: 100%[^}]*max-height: min\(64dvh, 640px\)/, 'a tall video never needs the page to scroll')
  assert.doesNotMatch(block, /animation|transition/, 'no motion at all, so reduced motion is respected')
  assert.match(css, /prefers-reduced-motion: reduce/)
})

test('Sign-up: a secondary button right below Start surfing', () => {
  const s = read('../src/screens/Signup.jsx')
  const start = s.indexOf('Start surfing')
  const tour = s.indexOf('{TOUR_LABEL}')
  assert.ok(start !== -1 && tour > start, 'after the Start surfing button')
  assert.ok(s.indexOf('</button>', start) < s.indexOf('<button ref={tourBtn}'), 'directly after it')
  assert.match(s, /<button ref=\{tourBtn\} className="btn full tour-btn"/, 'a plain .btn, not .pri')
  assert.doesNotMatch(s.slice(s.indexOf('<button ref={tourBtn}'), tour), /\bpri\b/)
  assert.match(s, /<TourDialog open=\{tourOpen\} onChange=\{setTourOpen\} returnFocusRef=\{tourBtn\} \/>/)
})

test('the "i" menu has the same entry, and its dialog sits outside the panel so closing the panel keeps it open', () => {
  const m = read('../src/components/DemoMenu.jsx')
  const panelEnd = m.indexOf('      <button\n        ref={btnRef}')
  assert.ok(m.indexOf('{TOUR_LABEL}') !== -1 && m.indexOf('{TOUR_LABEL}') < panelEnd, 'entry in the panel')
  assert.ok(m.indexOf('<TourDialog') > panelEnd, 'dialog outside the panel')
  assert.match(m, /<TourDialog open=\{tourOpen\} onChange=\{setTourOpen\} returnFocusRef=\{btnRef\} \/>/, 'focus returns to the "i" button')
  assert.ok(m.indexOf('{TOUR_LABEL}') < m.indexOf('Start over</button>'), 'Start over stays last')
})
