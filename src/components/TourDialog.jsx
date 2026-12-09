import { useEffect, useRef } from 'react'
import { TOUR_ARIA_LABEL, TOUR_NOTE, TOUR_SUMMARY, TOUR_TITLE, tourNext, tourVideoProps } from '../lib/tour.js'
import { CloseIcon } from './Icons.jsx'

// The 53-second tour in a modal dialog. A native <dialog> opened with showModal(), so the browser
// itself keeps Tab inside it, makes the page behind it inert and closes it on Esc.
//   - Focus goes into the dialog when it opens (the Close button comes first) and back to
//     `returnFocusRef` when it closes.
//   - The <video> is only on the page while the dialog is open, with preload="none" and no
//     autoplay: nothing downloads until Play, and closing the dialog stops the video.
//   - Esc, the Close button and a tap on the dark backdrop all close it (tourNext in lib/tour.js).
export default function TourDialog({ open, onChange, returnFocusRef }) {
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
    return () => {
      // Runs after the dialog has left the page, so the page behind is no longer inert.
      if (dialog?.open) dialog.close()
      returnFocusRef?.current?.focus()
    }
  }, [open, returnFocusRef])

  if (!open) return null
  const send = (event) => onChange(tourNext(open, event))

  return (
    <dialog
      ref={ref}
      className="tour-dialog"
      role="dialog"
      aria-label={TOUR_ARIA_LABEL}
      // Esc fires "cancel"; we close through our own state so there is one source of truth.
      onCancel={(e) => {
        e.preventDefault()
        send('escape')
      }}
      // A click on the dialog box itself (not on anything inside it) is a click on the backdrop.
      onClick={(e) => e.target === e.currentTarget && send('backdrop')}
    >
      <div className="tour-inner">
        <div className="tour-head">
          <h2>{TOUR_TITLE}</h2>
          <button className="btn tour-close" onClick={() => send('close')}>
            <span className="ico"><CloseIcon /></span>Close
          </button>
        </div>
        <video className="tour-video" {...tourVideoProps(import.meta.env.BASE_URL)}>
          Your browser can't play this video. {TOUR_SUMMARY}
        </video>
        <p className="tour-summary">{TOUR_SUMMARY}</p>
        <p className="tour-note muted small">{TOUR_NOTE}</p>
      </div>
    </dialog>
  )
}
