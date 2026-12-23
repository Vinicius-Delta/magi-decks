import { Bar, Stage } from '../../kit'
import './magi-slide-3a.css'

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
  { name: 'Coach', kind: 'Cut', cls: 'c1', bars: [92, 68, 80] },
  { name: 'Tracker', kind: 'Cut', cls: 'c2', bars: [78, 96, 62] },
  { name: 'AI analyzer', kind: 'Cut', cls: 'c3', bars: [88, 70, 84] },
  { name: 'Assessment Decks', kind: 'Chosen', cls: 'c4', chosen: true, bars: [104, 86, 94] },
]

export default function MagiSlide3A() {
  return (
    <Stage width={1280} height={720} className="s3-base s3a">
      {() => (
        <>
          <div className="s3a-fan">
            {CARDS.map((c) => (
              <div key={c.name} className={`s3a-card ${c.cls}`} data-chosen={c.chosen || undefined}>
                <div className="s3a-card__top">
                  <span className="s3a-card__kind">{c.kind}</span>
                  <div className="s3a-card__title">{c.name}</div>
                </div>
                <div className="s3a-card__body">
                  {c.bars.map((w, i) => (
                    <Bar key={i} w={w} h={8} r={4} tone={c.chosen ? 3 : 2} />
                  ))}
                  <div className="s3a-card__chip">{c.chosen ? 'Manual · Local' : '[exploration]'}</div>
                </div>
              </div>
            ))}
          </div>
          <Copy />
        </>
      )}
    </Stage>
  )
}
