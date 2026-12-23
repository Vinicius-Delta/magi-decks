import { Bar } from '../../kit'
import './screen.css'

// MAGI Decks screens, drawn at the Android phone's true points (412 x 915).
// Strings are the real en strings from the app; the rest are bars.
// final: Focus Lens, Next Focus revealed. prereveal: facedown card.
// sketch: the same layout as a line drawing, no words.

export type MagiMode = 'final' | 'prereveal' | 'sketch'

const SPOKES = Array.from({ length: 16 }, (_, i) => (i * Math.PI * 2) / 16 - Math.PI / 2)

function Nav() {
  return (
    <div className="mg-nav">
      <span className="mg-nav__item">Evaluate</span>
      <span className="mg-nav__item" data-on>Focus Lens</span>
    </div>
  )
}

function Reveal() {
  return (
    <>
      <div className="mg-pill">You still have 3h 09m to move your focus forward</div>
      <div className="mg-card">
        <div className="mg-card__title">Build your resume in Word or Google Docs</div>
        <div className="mg-card__body">
          <Bar w={300} h={8} tone={3} />
          <Bar w={310} h={8} tone={3} />
          <Bar w={190} h={8} tone={3} />
        </div>
        <div className="mg-rule" />
        <div className="mg-card__eyebrow">How to do it</div>
        <ol className="mg-steps">
          {[210, 270, 250, 200].map((w, i) => (
            <li key={i}>
              <span className="mg-step">{i + 1}</span>
              <Bar w={w} h={8} tone={3} />
            </li>
          ))}
        </ol>
      </div>
      <div className="mg-actions">
        <span className="mg-btn">Remind me later</span>
        <span className="mg-btn mg-btn--done">Completed</span>
      </div>
      <Nav />
    </>
  )
}

function PreReveal() {
  return (
    <>
      <div className="mg-kicker">
        <i /> Next step <i />
      </div>
      <div className="mg-deck">
        <span className="mg-deck__back" />
        <div className="mg-deck__face">
          <svg viewBox="0 0 322 322" width="322" height="322" aria-hidden>
            {SPOKES.map((a, i) => (
              <line key={i} x1="161" y1="161" x2={161 + Math.cos(a) * 240} y2={161 + Math.sin(a) * 240} />
            ))}
            <circle cx="161" cy="161" r="104" fill="#fffdf8" />
          </svg>
          <span className="mg-deck__disc">
            <Bar w={30} h={4} r={2} tone={1} />
            <Bar w={24} h={4} r={2} tone={1} />
            <Bar w={16} h={4} r={2} tone={1} />
          </span>
        </div>
      </div>
      <div className="mg-hint">Tap to reveal</div>
      <Nav />
    </>
  )
}

function Sketch() {
  return (
    <div className="mg-sketch">
      <span className="mg-sk mg-sk--pill" />
      <div className="mg-sk mg-sk--card">
        <span className="mg-sk-line" style={{ width: 230, height: 14 }} />
        <span className="mg-sk-line" style={{ width: 180, height: 14 }} />
        <span className="mg-sk-line" style={{ width: 300, height: 7, marginTop: 14 }} />
        <span className="mg-sk-line" style={{ width: 280, height: 7 }} />
        <span className="mg-sk-line" style={{ width: 150, height: 7 }} />
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="mg-sk-step">
            <i />
            <span className="mg-sk-line" style={{ width: 200 - i * 14, height: 7 }} />
          </span>
        ))}
      </div>
      <div className="mg-sk-actions">
        <span className="mg-sk" />
        <span className="mg-sk" />
      </div>
      <span className="mg-sk mg-sk--nav" />
    </div>
  )
}

export function MagiScreen({ mode }: { mode: MagiMode }) {
  return (
    <div className="mg-screen" data-mode={mode}>
      {mode === 'final' ? <Reveal /> : mode === 'prereveal' ? <PreReveal /> : <Sketch />}
    </div>
  )
}
