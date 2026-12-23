import { Bar, Stage } from '../../kit'
import './magi-slide-4c.css'

// Slide 4 Option C: Honest status — overlapping close-up cards left, Proven vs. Untested contrast right.
export default function MagiSlide4C() {
  return (
    <Stage width={1280} height={720} className="s4c">
      {() => (
        <>
          <div className="s4c-stack">
            <div className="s4c-card s4c-card--back">
              <div className="s4c-tag">Review Summary</div>
              <div className="s4c-card__title">Flagged gaps without scores</div>
              <div className="s4c-rows">
                <div className="s4c-row"><i /><Bar w={190} h={7} r={3.5} tone={3} /></div>
                <div className="s4c-row"><i /><Bar w={160} h={7} r={3.5} tone={2} /></div>
                <div className="s4c-row"><i /><Bar w={140} h={7} r={3.5} tone={2} /></div>
              </div>
            </div>

            <div className="s4c-card s4c-card--front">
              <div className="s4c-tag">Focus Lens</div>
              <div className="s4c-card__title">Build your resume in Word or Google Docs</div>
              <p className="s4c-card__sub">One Next Focus surfaced at a time, stored locally on device.</p>
              <div className="s4c-btns">
                <span className="s4c-btn">Remind me later</span>
                <span className="s4c-btn s4c-btn--done">Completed</span>
              </div>
            </div>

            <div className="s4c-chip">Web demo: [live demo URL]</div>
          </div>

          <div className="s4c-copy">
            <div className="s4c-eyebrow">Outcomes and learnings</div>
            <h2 className="s4c-title">Built and shipped. Not yet proven.</h2>
            <div className="s4c-callouts">
              <div className="s4c-callout">
                <span className="s4c-label">Proven</span>
                <p>The product frame held: manual decks, local-only storage, and zero coaching bloat.</p>
              </div>
              <div className="s4c-callout">
                <span className="s4c-label s4c-label--cut">Untested</span>
                <p>Whether designers finish decks, return, or fix materials after Focus Lens.</p>
              </div>
            </div>
            <div className="s4c-note">Next: watch real job-search sessions before adding features.</div>
          </div>
        </>
      )}
    </Stage>
  )
}

