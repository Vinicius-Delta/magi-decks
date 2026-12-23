import { Bar, Stage } from '../../kit'
import './magi-slide-4b.css'

// Slide 4 Option B: Horizontal 3-step shipped loop on top, headline + 2 callouts across the bottom.
export default function MagiSlide4B() {
  return (
    <Stage width={1280} height={720} className="s4b">
      {() => (
        <>
          <div className="s4b-strip">
            <div className="s4b-step">
              <div className="s4b-step__num">1 · Flag</div>
              <div className="s4b-step__title">Self-inspect one card</div>
              <div className="s4b-step__card">
                <strong>Build your resume in Word or Google Docs</strong>
                <Bar w={200} h={7} r={3.5} tone={3} />
                <Bar w={160} h={7} r={3.5} tone={2} />
                <span className="s4b-pill s4b-pill--warn">Needs work</span>
              </div>
            </div>

            <div className="s4b-step">
              <div className="s4b-step__num">2 · Collect</div>
              <div className="s4b-step__title">Review Summary</div>
              <div className="s4b-step__card">
                <div className="s4b-row"><i /><Bar w={190} h={7} r={3.5} tone={3} /></div>
                <div className="s4b-row"><i /><Bar w={155} h={7} r={3.5} tone={2} /></div>
                <div className="s4b-row"><i /><Bar w={175} h={7} r={3.5} tone={2} /></div>
              </div>
            </div>

            <div className="s4b-step" data-accent>
              <div className="s4b-step__num">3 · Act</div>
              <div className="s4b-step__title">Focus Lens</div>
              <div className="s4b-step__card">
                <strong>One Next Focus today</strong>
                <Bar w={180} h={7} r={3.5} tone={3} />
                <span className="s4b-pill s4b-pill--done">Completed</span>
              </div>
            </div>
          </div>

          <div className="s4b-bottom">
            <div className="s4b-head">
              <div className="s4b-eyebrow">Outcomes and learnings</div>
              <h2 className="s4b-title">A finite loop beat an AI platform.</h2>
              <div className="s4b-note">Live mobile app (3 decks, 33 cards) + web demo: [live demo URL].</div>
            </div>
            <div className="s4b-callouts">
              <div className="s4b-callout">
                <span className="s4b-label">Earned lesson</span>
                <p>Cutting scope from a broad career app to one diagnostic loop made it shippable.</p>
              </div>
              <div className="s4b-callout">
                <span className="s4b-label s4b-label--alt">Still untested</span>
                <p>Whether designers finish decks, return, and fix their materials.</p>
              </div>
            </div>
          </div>
        </>
      )}
    </Stage>
  )
}

