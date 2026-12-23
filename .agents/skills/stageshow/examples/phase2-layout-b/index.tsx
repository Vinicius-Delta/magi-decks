import { Stage, Text, Window } from '../../kit'
import './layout-b.css'

// Layout Option B: Scorecards integrated directly inside the Scrub Chamber header.
// Zero separate top strip: Harmony, Adonis, and Symmetry live as compact inline KPIs
// above the scrubbable site rows, paired side-by-side with the full-height Callout Inspector.

function MiniSilhouette() {
  return (
    <svg viewBox="0 0 64 84" className="p2lb-svg" aria-hidden="true">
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
  { rank: '#6', name: 'Calf', pct: 99.5, gap: 'ON TARGET', lag: false },
]

export default function Phase2LayoutB() {
  return (
    <Stage
      width={760}
      height={460}
      theme="dark"
      initial={{}}
      className="p2lb"
    >
      {() => (
        <Window title="Option B // Integrated Header KPIs + Full-Height Callout" className="p2lb-win">
          <div className="p2lb-body">
            <div className="p2lb-left">
              {/* Integrated compact 3-KPI strip inside Scrub Chamber header */}
              <div className="p2lb-kpi-bar">
                <div className="p2lb-kpi">
                  <Text className="p2lb-kicker">HARMONY</Text>
                  <span className="p2lb-kpi-num">91.4%</span>
                </div>
                <div className="p2lb-kpi">
                  <Text className="p2lb-kicker">ADONIS</Text>
                  <span className="p2lb-kpi-num">1.54</span>
                </div>
                <div className="p2lb-kpi" data-alert>
                  <Text className="p2lb-kicker">SYMMETRY</Text>
                  <span className="p2lb-kpi-num p2lb-kpi-num--alert">94.2%</span>
                </div>
              </div>

              <div className="p2lb-filter-row">
                <Text className="p2lb-kicker">SCRUB SITES</Text>
                <div className="p2lb-filters">
                  <span className="p2lb-pill" data-active>All</span>
                  <span className="p2lb-pill">Hypertrophy</span>
                  <span className="p2lb-pill">Cond.</span>
                </div>
              </div>

              <div className="p2lb-rows">
                {ROWS.map((r) => (
                  <div key={r.name} className="p2lb-row" data-selected={r.selected || undefined}>
                    <span className="p2lb-row-name">
                      <span className="p2lb-rank">{r.rank}</span> {r.name}
                    </span>
                    <div className="p2lb-track">
                      <div
                        className="p2lb-fill"
                        data-lagging={r.lag || undefined}
                        style={{ width: `${r.pct}%` }}
                      />
                    </div>
                    <span className="p2lb-gap" data-lagging={r.lag || undefined}>{r.gap}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Full-Height Docked Callout Inspector */}
            <div className="p2lb-callout">
              <div className="p2lb-callout-head">
                <div>
                  <Text className="p2lb-kicker">CALLOUT // INSPECTOR</Text>
                  <div className="p2lb-callout-title">UPPER ARM</div>
                </div>
                <span className="p2lb-badge">LAG + ASYM</span>
              </div>

              <div className="p2lb-callout-mid">
                <div className="p2lb-svg-box">
                  <MiniSilhouette />
                </div>
                <div className="p2lb-metrics">
                  <div>
                    <Text className="p2lb-lbl">ACTUAL / IDEAL</Text>
                    <Text className="p2lb-val">38.2 / 40.9 cm</Text>
                  </div>
                  <div>
                    <Text className="p2lb-lbl">BILATERAL L / R</Text>
                    <Text className="p2lb-val p2lb-val--alert">38.2 · 39.5 cm</Text>
                  </div>
                  <div>
                    <Text className="p2lb-lbl">ASYMMETRY (1.5% DB)</Text>
                    <Text className="p2lb-val p2lb-val--alert">Δ 3.3% · Weakest L</Text>
                  </div>
                </div>
              </div>

              <div className="p2lb-formula">
                <div className="p2lb-formula-top">
                  <Text className="p2lb-kicker">CASEY BUTT FORMULA</Text>
                  <span className="p2lb-source">NATIVE</span>
                </div>
                <Text className="p2lb-formula-txt">1.71 × Wrist + 0.06 × Height</Text>
                <Text className="p2lb-cue">Flexed peak · full biceps contraction</Text>
              </div>
            </div>
          </div>
        </Window>
      )}
    </Stage>
  )
}

