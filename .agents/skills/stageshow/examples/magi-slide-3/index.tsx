import { Bar, Stage } from '../../kit'
import './magi-slide-3.css'

// Slide 3, layout A: four directions at one fidelity on the left, copy on the right.
// Wireframes are placeholders until real exploration frames exist.
const DIRECTIONS = [
  { name: 'Coach', rows: [70, 54, 62] },
  { name: 'Tracker', rows: [58, 72, 46] },
  { name: 'AI analyzer', rows: [66, 50, 60] },
  { name: 'Assessment Decks', rows: [60, 60, 60], chosen: true },
]

export default function MagiSlide3() {
  return (
    <Stage width={1280} height={720} className="s3">
      {() => (
        <>
          <div className="s3-grid">
            {DIRECTIONS.map((d) => (
              <div key={d.name} className="s3-tile" data-chosen={d.chosen || undefined}>
                <div className="s3-tile__label">
                  <span>{d.name}</span>
                  {d.chosen && <em>Chosen</em>}
                </div>
                <div className="s3-tile__art">
                  <Bar w={110} h={10} r={5} tone={3} />
                  {d.rows.map((w, i) => (
                    <Bar key={i} w={w + 90} h={8} r={4} tone={2} />
                  ))}
                  <div className="s3-tile__block" />
                </div>
                <div className="s3-tile__tag">[exploration frame]</div>
              </div>
            ))}
          </div>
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
        </>
      )}
    </Stage>
  )
}
