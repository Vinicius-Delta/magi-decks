import { Bar, Stage } from '../../kit'
import './magi-slide-3c.css'

function Copy() {
  return (
    <div className="s3-copy">
      <div className="s3-eyebrow">Trade-offs and explorations</div>
      <h2 className="s3-title">I cut the clever parts.</h2>
      <div className="s3-callouts">
        <div className="s3-callout">
          <span className="s3-label s3-label--cut">I cut</span>
          <p>AI recommendations. A black box should not judge your work.</p>
        </div>
        <div className="s3-callout">
          <span className="s3-label">I kept</span>
          <p>Hand-written decks and data that stays on the phone.</p>
        </div>
      </div>
      <div className="s3-note">The Impeccable critique made the flow clearer. I rejected anything motivational or playful.</div>
    </div>
  )
}

const SPOKES = Array.from({ length: 12 }, (_, i) => (i * Math.PI * 2) / 12 - Math.PI / 2)
const REJECTED = [
  { name: 'Coach', cls: 'b1' },
  { name: 'Tracker', cls: 'b2' },
  { name: 'AI analyzer', cls: 'b3' },
]

export default function MagiSlide3C() {
  return (
    <Stage width={1280} height={720} className="s3-base s3c">
      {() => (
        <>
          <div className="s3c-stage">
            {REJECTED.map((r) => (
              <div key={r.name} className={`s3c-back ${r.cls}`}>
                <svg viewBox="0 0 220 300" width="220" height="300" aria-hidden>
                  {SPOKES.map((a, i) => (
                    <line key={i} x1="110" y1="150" x2={110 + Math.cos(a) * 180} y2={150 + Math.sin(a) * 180} />
                  ))}
                  <circle cx="110" cy="150" r="62" fill="#f7f0e6" />
                </svg>
                <span className="s3c-back__label">{r.name}</span>
              </div>
            ))}
            <div className="s3c-picked">
              <div className="s3c-picked__pill">Chosen direction</div>
              <div className="s3c-picked__title">Assessment Decks</div>
              <div className="s3c-picked__sub">Finite, manual cards for resume, portfolio and LinkedIn.</div>
              <div className="s3c-picked__rule" />
              <div className="s3c-picked__rows">
                {[180, 210, 150].map((w, i) => (
                  <div key={i} className="s3c-picked__row">
                    <span>{i + 1}</span>
                    <Bar w={w} h={8} r={4} tone={3} />
                  </div>
                ))}
              </div>
              <div className="s3c-picked__btn">Local-only · No AI</div>
            </div>
          </div>
          <Copy />
        </>
      )}
    </Stage>
  )
}
