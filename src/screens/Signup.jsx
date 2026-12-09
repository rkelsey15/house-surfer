import { useRef, useState } from 'react'
import Logo from '../components/Logo.jsx'
import MoodImage from '../components/MoodImage.jsx'
import TourDialog from '../components/TourDialog.jsx'
import { MOOD_PHOTOS } from '../lib/credits.js'
import { makeHandleOptions } from '../lib/handles.js'
import { useProfile } from '../lib/ProfileContext.jsx'
import { TOUR_LABEL } from '../lib/tour.js'

// First screen: pick an anonymous handle and read the house rules.
export default function Signup() {
  const { saveProfile } = useProfile()
  const [options, setOptions] = useState(() => makeHandleOptions(3))
  const [picked, setPicked] = useState(options[0])
  const [tourOpen, setTourOpen] = useState(false)
  const tourBtn = useRef(null)

  function shuffle() {
    const next = makeHandleOptions(3)
    setOptions(next)
    setPicked(next[0])
  }

  return (
    <div className="signup">
      {/* Phones: photo on top. Laptops (1024 px and up): photo fills the left half, form on the right. */}
      <MoodImage photo={MOOD_PHOTOS.welcome} position="50% 40%" fill className="signup-photo" />
      <div className="signup-form">
      <div className="hero">
        <Logo center />
        <h1>Pick your surfer name</h1>
        <p>You stay anonymous. People only ever see this handle.</p>
      </div>

      <div role="radiogroup" aria-label="Surfer name">
        {options.map((handle) => (
          <button
            key={handle}
            role="radio"
            aria-checked={picked === handle}
            className={picked === handle ? 'opt sel' : 'opt'}
            onClick={() => setPicked(handle)}
          >
            {handle}
            <span className="radio" />
          </button>
        ))}
      </div>
      <button className="btn quiet" onClick={shuffle}>
        Shuffle names
      </button>

      <h2 className="rules-title">House rules</h2>
      <ul className="rules">
        <li>Talk about the house, never the people in it.</li>
        <li>No names, schedules or plate numbers.</li>
        <li>Every comment and photo is screened before it posts.</li>
      </ul>

      <button className="btn pri full start" onClick={() => saveProfile(picked)}>
        Start surfing
      </button>
      {/* A secondary button under the main one: it opens the tour video in a dialog. */}
      <button ref={tourBtn} className="btn full tour-btn" aria-haspopup="dialog" onClick={() => setTourOpen(true)}>
        {TOUR_LABEL}
      </button>
      <TourDialog open={tourOpen} onChange={setTourOpen} returnFocusRef={tourBtn} />
      </div>
    </div>
  )
}
