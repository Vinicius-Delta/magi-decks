import { Bar, Stage } from '../../kit'
import './magi-slide-3b.css'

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

const CARDS = [
  { name: 'Coach', tag: 'Too broad', bars: [100, 74, 86] },
  { name: 'Tracker', tag: 'Wrong job', bars: [84, 108, 66] },
  { name: 'AI analyzer', tag: 'Black box', bars: [96, 78, 90] },
  { name: 'Assessment Decks', tag: 'Chosen', chosen: true, bars: [112, 92, 100] },
]

export default function MagiSlide3B() {
  return (
    <Stage width={1280} height={720} className="s3-base s3b">
      {() => (
        <>
          <div className="s3b-row">
            {CARDS.map((c) => (
              <div key={c.name} className="s3b-card" data-chosen={c.chosen || undefined}>
                <div className="s3b-card__head">
                  <span className="s3b-card__tag">{c.tag}</span>
                  <div className="s3b-card__title">{c.name}</div>
                </div>
                <div className="s3b-card__lines">
                  {c.bars.map((w, i) => (
                    <Bar key={i} w={w} h={8} r={4} tone={c.chosen ? 3 : 2} />
                  ))}
                </div>
                <div className="s3b-card__foot">{c.chosen ? '10–15 min · Local' : '[exploration]'}</div>
              </div>
            ))}
          </div>
          <Copy />
        </>
      )}
    </Stage>
  )
}
