import { Bar, Stage } from '../../kit'
import './magi-slide-4a.css'

// Slide 4 Option A: Demo-led browser hero + two mobile close-up satellites below.
export default function MagiSlide4A() {
  return (
    <Stage width={1280} height={720} className="s4a">
      {() => (
        <>
          <div className="s4a-visual">
            <div className="s4a-browser">
              <div className="s4a-browser__bar">
                <span className="s4a-dots"><i /><i /><i /></span>
                <span className="s4a-url">[live demo URL]</span>
              </div>
              <div className="s4a-browser__body">
                <div className="s4a-tag">Demo Web Experience</div>
                <div className="s4a-browser__title">Job-Search Materials Snapshot</div>
                <p className="s4a-browser__sub">A 4-card diagnostic pass in the browser—no install or account.</p>
                <div className="s4a-browser__cards">
                  {['Resume', 'Portfolio', 'LinkedIn', 'Readiness'].map((label, i) => (
                    <div key={label} className="s4a-mini" data-on={i === 0 || undefined}>
                      <span>{label}</span>
                      <Bar w={72 - i * 8} h={6} r={3} tone={i === 0 ? 3 : 2} />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="s4a-sat s4a-sat--left">
              <div className="s4a-tag">Review Summary</div>
              <div className="s4a-sat__line"><strong>3 flagged gaps</strong> ready to fix</div>
              <Bar w={180} h={7} r={3.5} tone={2} />
            </div>

            <div className="s4a-sat s4a-sat--right">
              <div className="s4a-tag">Focus Lens</div>
              <div className="s4a-sat__pill">One Next Focus per day</div>
            </div>
          </div>

          <div className="s4a-copy">
            <div className="s4a-eyebrow">Outcomes and learnings</div>
            <h2 className="s4a-title">Try the diagnostic, not just the slides.</h2>
            <div className="s4a-callouts">
              <div className="s4a-callout">
                <span className="s4a-label">What&apos;s live</span>
                <p>33-card mobile app and a 4-card web demo at [live demo URL].</p>
              </div>
              <div className="s4a-callout">
                <span className="s4a-label s4a-label--alt">What I learned</span>
                <p>Writing the brief before prompting stopped AI drift and kept scope small.</p>
              </div>
            </div>
            <div className="s4a-note">Untested: completion, return rate, and real material fixes.</div>
          </div>
        </>
      )}
    </Stage>
  )
}

