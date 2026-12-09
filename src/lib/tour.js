// The 53-second tour video: the words, the file paths and the rules for the video element, in one
// plain file (no React) so tests can run the real code.
//
// WHY the video loads on demand: it is about 1.8 MB (a 53 second portrait screen recording, 540 x
// 1168; the first version was 10.6 MB at 1080 wide and was shrunk because a phone shows it about 300
// px wide), still about ten times the app's code. The <video> element is only put on the page once someone opens the
// dialog, and it has preload="none", so a visitor who never plays it never downloads it (only the
// 63 kB poster image loads when the dialog opens). It never autoplays.
// WHY re-record: the video shows the real screens with captions burned in, so it goes stale when
// the UI changes a lot (sign-up, Surf, the map chips and rule line, Top, badges). Re-record after a
// big UI change and replace public/media/tour.mp4 and tour-poster.jpg. The date in TOUR_NOTE is the
// recording date; change it when you replace the video.

export const TOUR_LABEL = 'Watch the 53-second tour'
export const TOUR_TITLE = '53-second tour'
export const TOUR_ARIA_LABEL = 'House Surfer 53-second tour video'
export const TOUR_SUMMARY = 'Shows: sign-up, rating a home on Surf, map filters and the Gold rule line, Top, and badges. Captions are in the video.'
export const TOUR_NOTE = 'Tour recorded Dec 2026. The app uses sample data.'

// `base` is import.meta.env.BASE_URL ("/house-surfer/" on the site, "/" never assumed), so the
// files are found wherever the app is served.
export const tourUrls = (base) => ({ video: `${base}media/tour.mp4`, poster: `${base}media/tour-poster.jpg` })

// Everything the <video> element gets. Native controls, a poster, nothing downloaded until play,
// and NO autoplay (there is deliberately no autoPlay key here).
export const tourVideoProps = (base) => {
  const { video, poster } = tourUrls(base)
  return { src: video, poster, controls: true, preload: 'none', playsInline: true }
}

// What the dialog does with each thing that happens (Esc, the Close button, a tap on the backdrop).
// The dialog component calls this, so the open, Esc and close behaviour is testable without a browser.
export function tourNext(open, event) {
  if (event === 'open') return true
  if (event === 'close' || event === 'escape' || event === 'backdrop') return false
  return open
}
