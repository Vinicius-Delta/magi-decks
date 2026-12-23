import { Stage, Text, Window } from '../../kit'
import './sym-2.css'

// Symmetry Option 2: Expanded Symmetry HUD Scorecard (with 4-limb L/R list inside it)
// stacked above the Callout Inspector on the right.

function MiniSilhouette() {
  return (
    <svg viewBox="0 0 64 84" className="p2s2-svg" aria-hidden="true">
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
  { rank: '#1', name: 'Shoulders', tag: 'GAIN', pct: 96.8, gap: '-3.8 cm', lag: true },
  { rank: '#2', name: 'Waist', tag: 'CUT', pct: 88.0, gap: '+4.2 cm', lag: true },
  { rank: '#3', name: 'Upper Arm', tag: 'GAIN', pct: 93.4, gap: '-2.7 cm', lag: true, selected: true },
  { rank: '#4', name: 'Forearm', tag: 'GAIN', pct: 94.2, gap: '-1.9 cm', lag: true },
  { rank: '#5', name: 'Chest', tag: 'GAIN', pct: 97.6, gap: '-2.4 cm', lag: true },
  { rank: '#6', name: 'Thigh', tag: 'GAIN', pct: 95.7, gap: '-2.6 cm', lag: true },
  { rank: '#7', name: 'Calf', tag: 'GAIN', pct: 99.5, gap: 'ON TARGET', lag: false },
]

const LIMBS = [
  { name: 'Arm', delta: '3.3%', alert: true },
  { name: 'Forearm', delta: '1.9%', alert: true },
  { name: 'Thigh', delta: '0.9%', alert: false },
  { name: 'Calf', delta: '0.7%', alert: false },
]

export default function Phase2Sym2() {
  return (
    <Stage width={760} height={470} theme="dark" initial={{}} className="p2s2">
      {() => (
        <Window title="Symmetry 2 // Expanded Symmetry HUD Scorecard" className="p2s2-win">
          <div className="p2s2-body">
            <div className="p2s2-left">
              <div className="p2s2-left-head">
                <div>
                  <Text className="p2s2-kicker">GAP ANALYSIS // ALL SITES</Text>
                  <div className="p2s2-hero">93.4% <span>-2.7 CM</span></div>
                </div>
                <div className="p2s2-filters">
                  <span className="p2s2-pill" data-active>All</span>
                  <span className="p2s2-pill">Gain</span>
                  <span className="p2s2-pill">Cut</span>
                </div>
              </div>

              <div className="p2s2-rows">
                {ROWS.map((r) => (
                  <div key={r.name} className="p2s2-row" data-selected={r.selected || undefined}>
                    <span className="p2s2-row-name">
                      <span className="p2s2-rank">{r.rank}</span> {r.name}
                      <span className="p2s2-cat" data-cut={r.tag === 'CUT' || undefined}>{r.tag}</span>
                    </span>
                    <div className="p2s2-track">
                      <div className="p2s2-fill" data-lagging={r.lag || undefined} style={{ width: `${r.pct}%` }} />
                    </div>
                    <span className="p2s2-gap" data-lagging={r.lag || undefined}>{r.gap}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p2s2-right">
              <div className="p2s2-top-pair">
                <div className="p2s2-score">
                  <Text className="p2s2-kicker">HARMONY</Text>
                  <span className="p2s2-score-val">91.4%</span>
                </div>
                <div className="p2s2-score">
                  <Text className="p2s2-kicker">ADONIS INDEX</Text>
                  <span className="p2s2-score-val">1.54</span>
                </div>
              </div>

              {/* Expanded Symmetry Scorecard with 4-Limb HUD inside */}
              <div className="p2s2-sym-card">
                <div className="p2s2-sym-main">
                  <Text className="p2s2-kicker">BILATERAL SYMMETRY</Text>
                  <div className="p2s2-sym-score">94.2%</div>
                  <Text className="p2s2-sym-note">2 LIMBS &gt; 1.5% DB</Text>
                </div>
                <div className="p2s2-sym-bars">
                  {LIMBS.map((l) => (
                    <div key={l.name} className="p2s2-sym-item">
                      <span className="p2s2-sym-lbl">{l.name}</span>
                      <span className="p2s2-sym-pct" data-alert={l.alert || undefined}>Δ {l.delta}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p2s2-callout">
                <div className="p2s2-callout-head">
                  <div>
                    <Text className="p2s2-kicker">INSPECTOR // NATIVE</Text>
                    <div className="p2s2-callout-title">UPPER ARM</div>
                  </div>
                  <span className="p2s2-badge">LAG + ASYM</span>
                </div>
                <div className="p2s2-callout-mid">
                  <div className="p2s2-svg-box"><MiniSilhouette /></div>
                  <div className="p2s2-metrics">
                    <div>
                      <Text className="p2s2-lbl">ACTUAL / IDEAL</Text>
                      <Text className="p2s2-val">38.2 / 40.9 cm</Text>
                    </div>
                    <div>
                      <Text className="p2s2-lbl">BILATERAL L / R</Text>
                      <Text className="p2s2-val p2s2-val--alert">38.2 · 39.5 cm (Δ3.3%)</Text>
                    </div>
                    <div>
                      <Text className="p2s2-lbl">FORMULA</Text>
                      <Text className="p2s2-val">1.71 × Wrist + 0.06 × Ht</Text>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Window>
      )}
    </Stage>
  )
}

