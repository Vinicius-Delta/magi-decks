import { Stage, Text, Window } from '../../kit'
import './layout-a.css'

// Layout Option A: 3-Card Scorecard Strip above the Scrub List + Callout Inspector.
// Full-width top strip highlights Harmony %, Adonis Index, and Bilateral Symmetry;
// main split below pairs the scrubbable site bars with the Docked Anatomical Callout.

function MiniSilhouette() {
  return (
    <svg viewBox="0 0 64 84" className="p2la-svg" aria-hidden="true">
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
  { rank: '#4', name: 'Thigh', pct: 95.7, gap: '-2.6 cm', lag: true },
  { rank: '#5', name: 'Calf', pct: 99.5, gap: 'ON TARGET', lag: false },
]

export default function Phase2LayoutA() {
  return (
    <Stage
      width={760}
      height={460}
      theme="dark"
      initial={{}}
      className="p2la"
    >
      {() => (
        <Window title="Option A // Top 3-Card Scorecard Strip + Scrub & Callout" className="p2la-win">
          <div className="p2la-body">
            {/* Top 3-Card Scorecard Strip */}
            <div className="p2la-strip">
              <div className="p2la-card">
                <Text className="p2la-kicker">01 // HARMONY</Text>
                <div className="p2la-card-val">91.4<span>%</span></div>
                <Text className="p2la-card-sub">CASEY BUTT</Text>
              </div>
              <div className="p2la-card">
                <Text className="p2la-kicker">02 // ADONIS INDEX</Text>
                <div className="p2la-card-val">1.54</div>
                <Text className="p2la-card-sub">TARGET 1.618</Text>
              </div>
              <div className="p2la-card" data-alert>
                <Text className="p2la-kicker">03 // SYMMETRY</Text>
                <div className="p2la-card-val p2la-card-val--alert">94.2<span>%</span></div>
                <Text className="p2la-card-sub p2la-card-sub--alert">2 LIMBS &gt;1.5%</Text>
              </div>
            </div>

            {/* Bottom Split: Scrub List + Docked Callout */}
            <div className="p2la-split">
              <div className="p2la-left">
                <div className="p2la-left-head">
                  <Text className="p2la-kicker">GAP ANALYSIS // 9 SITES</Text>
                  <div className="p2la-filters">
                    <span className="p2la-pill" data-active>All</span>
                    <span className="p2la-pill">Hypertrophy</span>
                    <span className="p2la-pill">Cond.</span>
                  </div>
                </div>

                <div className="p2la-rows">
                  {ROWS.map((r) => (
                    <div key={r.name} className="p2la-row" data-selected={r.selected || undefined}>
                      <span className="p2la-row-name">
                        <span className="p2la-rank">{r.rank}</span> {r.name}
                      </span>
                      <div className="p2la-track">
                        <div
                          className="p2la-fill"
                          data-lagging={r.lag || undefined}
                          style={{ width: `${r.pct}%` }}
                        />
                      </div>
                      <span className="p2la-gap" data-lagging={r.lag || undefined}>{r.gap}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p2la-callout">
                <div className="p2la-callout-head">
                  <div>
                    <Text className="p2la-kicker">INSPECTOR</Text>
                    <div className="p2la-callout-title">UPPER ARM</div>
                  </div>
                  <span className="p2la-badge">LAG + ASYM</span>
                </div>

                <div className="p2la-callout-mid">
                  <div className="p2la-svg-box">
                    <MiniSilhouette />
                  </div>
                  <div className="p2la-metrics">
                    <div>
                      <Text className="p2la-lbl">ACTUAL / IDEAL</Text>
                      <Text className="p2la-val">38.2 / 40.9 cm</Text>
                    </div>
                    <div>
                      <Text className="p2la-lbl">BILATERAL L / R</Text>
                      <Text className="p2la-val p2la-val--alert">38.2 · 39.5 cm (Δ3.3%)</Text>
                    </div>
                  </div>
                </div>

                <div className="p2la-formula">
                  <Text className="p2la-kicker">FORMULA // NATIVE</Text>
                  <Text className="p2la-formula-txt">1.71 × Wrist + 0.06 × Height</Text>
                </div>
              </div>
            </div>
          </div>
        </Window>
      )}
    </Stage>
  )
}

