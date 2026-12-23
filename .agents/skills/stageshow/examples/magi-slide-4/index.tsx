import { Bar, Stage } from '../../kit'
import './magi-slide-4.css'

// Slide 4, layout A: close-up mosaic of shipped UI on the left, outcomes & learnings on the right.
export default function MagiSlide4() {
  return (
    <Stage width={1280} height={720} className="s4">
      {() => (
        <>
          <div className="s4-mosaic">
            <div className="s4-tile s4-tile--summary">
              <div className="s4-tile__tag">Review Summary</div>
              <div className="s4-summary-card">
                <div className="s4-summary-row" data-open>
                  <span className="s4-dot" />
                  <div className="s4-summary-text">
                    <strong>Build your resume in Word or Google Docs</strong>
                    <Bar w={170} h={7} r={3.5} tone={3} />
                  </div>
                </div>
                <div className="s4-summary-row">
                  <span className="s4-dot" />
                  <Bar w={140} h={7} r={3.5} tone={2} />
                </div>
                <div className="s4-summary-row">
                  <span className="s4-dot" />
                  <Bar w={118} h={7} r={3.5} tone={2} />
                </div>
              </div>
            </div>

            <div className="s4-tile s4-tile--focus">
              <div className="s4-tile__tag">Focus Lens</div>
              <div className="s4-focus-ui">
                <div className="s4-focus-pill">3h 09m left today</div>
                <div className="s4-focus-card">
                  <strong>One next step at a time</strong>
                  <Bar w={160} h={7} r={3.5} tone={3} />
                  <Bar w={120} h={7} r={3.5} tone={2} />
                </div>
                <div className="s4-focus-btns">
                  <span className="s4-btn">Remind me later</span>
                  <span className="s4-btn s4-btn--done">Completed</span>
                </div>
              </div>
            </div>

            <div className="s4-tile s4-tile--web">
              <div className="s4-web-bar">
                <span className="s4-web-dots"><i /><i /><i /></span>
                <span className="s4-web-url">[live demo URL]</span>
              </div>
              <div className="s4-web-body">
                <div>
                  <div className="s4-tile__tag">Demo Web Experience</div>
                  <div className="s4-web-title">Job-Search Materials Snapshot</div>
                </div>
                <span className="s4-web-cta">4-card pass →</span>
              </div>
            </div>
          </div>

          <div className="s4-copy">
            <div className="s4-eyebrow">Outcomes and learnings</div>
            <h2 className="s4-title">Shipped small. Validation is next.</h2>
            <div className="s4-callouts">
              <div className="s4-callout">
                <span className="s4-label">What&apos;s live</span>
                <p>Mobile app (3 decks, 33 cards) and web demo at [live demo URL].</p>
              </div>
              <div className="s4-callout">
                <span className="s4-label s4-label--learn">Learnings</span>
                <p>Cutting AI scope let me ship. Writing cards by hand kept judgment with the user.</p>
              </div>
            </div>
            <div className="s4-note">Untested: completion, return rate, and material fixes.</div>
          </div>
        </>
      )}
    </Stage>
  )
}
