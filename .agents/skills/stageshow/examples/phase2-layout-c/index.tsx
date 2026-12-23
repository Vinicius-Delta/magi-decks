import { Stage, Text, Window } from '../../kit'
import './layout-c.css'

// Layout Option C: Full-height Scrub List on the left (all 7+ sites visible cleanly),
// with compact 3-up Scorecards stacked directly above the Callout Inspector on the right.

function MiniSilhouette() {
  return (
    <svg viewBox="0 0 64 84" className="p2lc-svg" aria-hidden="true">
      <circle cx="32" cy="10" r="5" fill="none" stroke="rgba(202,202,199,0.36)" strokeWidth="1.4" />
      <path d="M21 20 L43 20 L38 44 L26 44 Z" fill="none" stroke="rgba(202,202,199,0.36)" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M21 20 L14 33 L12 45" fill="none" stroke="rgba(202,202,199,0.36)" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M43 20 L50 33 L52 45" fill="none" stroke="rgba(202,202,199,0.36)" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M26 44 L23 62 L23 78" fill="none" stroke="rgba(202,202,199,0.36)" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M38 44 L41 62 L41 78" fill="none" stroke="rgba(202,202,199,0.36)" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="18" y1="25" x2="14" y2="33" stroke="#FF6B1A" strokeWidth="3.2" strokeLinecap="round" />
      <line x1="46" y1="25" x2="50" y2="33" stroke="#FF6B1A" strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  )
}

const ROWS = [
  { rank: '#1', name: 'Shoulders', pct: 96.8, gap: '-3.8 cm', lag: true },
  { rank: '#2', name: 'Upper Arm', pct: 93.4, gap: '-2.7 cm', lag: true, selected: true },
  { rank: '#3', name: 'Forearm', pct: 94.2, gap: '-1.9 cm', lag: true },
  { rank: '#4', name: 'Chest', pct: 97.6, gap: '-2.4 cm', lag: true },
  { rank: '#5', name: 'Thigh', pct: 95.7, gap: '-2.6 cm', lag: true },
  { rank: '#6', name: 'Neck', pct: 98.7, gap: '-0.5 cm', lag: false },
  { rank: '#7', name: 'Calf', pct: 99.5, gap: 'ON TARGET', lag: false },
]

export default function Phase2LayoutC() {
  return (
    <Stage
      width={760}
      height={460}
      theme="dark"
      initial={{}}
      className="p2lc"
    >
      {() => (
        <Window title="Option C // Full-Height Scrub List + Stacked Scorecards & Callout" className="p2lc-win">
          <div className="p2lc-body">
            {/* Full-Height Left Scrub List */}
            <div className="p2lc-left">
              <div className="p2lc-left-head">
                <div>
                  <Text className="p2lc-kicker">GAP ANALYSIS // ALL SITES</Text>
                  <div className="p2lc-hero">93.4% <span>-2.7 CM</span></div>
                </div>
                <div className="p2lc-filters">
                  <span className="p2lc-pill" data-active>All</span>
                  <span className="p2lc-pill">Hyper.</span>
                  <span className="p2lc-pill">Cond.</span>
                </div>
              </div>

              <div className="p2lc-rows">
                {ROWS.map((r) => (
                  <div key={r.name} className="p2lc-row" data-selected={r.selected || undefined}>
                    <span className="p2lc-row-name">
                      <span className="p2lc-rank">{r.rank}</span> {r.name}
                    </span>
                    <div className="p2lc-track">
                      <div
                        className="p2lc-fill"
                        data-lagging={r.lag || undefined}
                        style={{ width: `${r.pct}%` }}
                      />
                    </div>
                    <span className="p2lc-gap" data-lagging={r.lag || undefined}>{r.gap}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Stack: Scorecards above Callout Inspector */}
            <div className="p2lc-right">
              <div className="p2lc-score-row">
                <div className="p2lc-score">
                  <Text className="p2lc-kicker">HARMONY</Text>
                  <span className="p2lc-score-val">91.4%</span>
                </div>
                <div className="p2lc-score">
                  <Text className="p2lc-kicker">ADONIS</Text>
                  <span className="p2lc-score-val">1.54</span>
                </div>
                <div className="p2lc-score" data-alert>
                  <Text className="p2lc-kicker">SYMMETRY</Text>
                  <span className="p2lc-score-val p2lc-score-val--alert">94.2%</span>
                </div>
              </div>

              <div className="p2lc-callout">
                <div className="p2lc-callout-head">
                  <div>
                    <Text className="p2lc-kicker">INSPECTOR</Text>
                    <div className="p2lc-callout-title">UPPER ARM</div>
                  </div>
                  <span className="p2lc-badge">LAG + ASYM</span>
                </div>

                <div className="p2lc-callout-mid">
                  <div className="p2lc-svg-box">
                    <MiniSilhouette />
                  </div>
                  <div className="p2lc-metrics">
                    <div>
                      <Text className="p2lc-lbl">ACTUAL / IDEAL</Text>
                      <Text className="p2lc-val">38.2 / 40.9 cm</Text>
                    </div>
                    <div>
                      <Text className="p2lc-lbl">BILATERAL L / R</Text>
                      <Text className="p2lc-val p2lc-val--alert">38.2 · 39.5 cm (Δ3.3%)</Text>
                    </div>
                  </div>
                </div>

                <div className="p2lc-formula">
                  <Text className="p2lc-kicker">CASEY BUTT // NATIVE</Text>
                  <Text className="p2lc-formula-txt">1.71 × Wrist + 0.06 × Height</Text>
                </div>
              </div>
            </div>
          </div>
        </Window>
      )}
    </Stage>
  )
}

