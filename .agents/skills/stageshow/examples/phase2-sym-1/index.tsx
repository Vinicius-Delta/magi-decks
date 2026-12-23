import { Stage, Text, Window } from '../../kit'
import './sym-1.css'

// Symmetry Option 1: Option C + Compact 4-Limb Symmetry HUD well below Callout.

function MiniSilhouette() {
  return (
    <svg viewBox="0 0 64 84" className="p2s1-svg" aria-hidden="true">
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
  { name: 'Arm', lr: '38.2 / 39.5', delta: 'Δ 3.3%', alert: true },
  { name: 'Forearm', lr: '30.8 / 31.4', delta: 'Δ 1.9%', alert: true },
  { name: 'Thigh', lr: '57.6 / 58.1', delta: 'Δ 0.9%', alert: false },
  { name: 'Calf', lr: '40.1 / 40.4', delta: 'Δ 0.7%', alert: false },
]

export default function Phase2Sym1() {
  return (
    <Stage width={760} height={470} theme="dark" initial={{}} className="p2s1">
      {() => (
        <Window title="Symmetry 1 // Option C + 4-Limb HUD Well Below Callout" className="p2s1-win">
          <div className="p2s1-body">
            <div className="p2s1-left">
              <div className="p2s1-left-head">
                <div>
                  <Text className="p2s1-kicker">GAP ANALYSIS // ALL SITES</Text>
                  <div className="p2s1-hero">93.4% <span>-2.7 CM</span></div>
                </div>
                <div className="p2s1-filters">
                  <span className="p2s1-pill" data-active>All</span>
                  <span className="p2s1-pill">Gain</span>
                  <span className="p2s1-pill">Cut</span>
                </div>
              </div>

              <div className="p2s1-rows">
                {ROWS.map((r) => (
                  <div key={r.name} className="p2s1-row" data-selected={r.selected || undefined}>
                    <span className="p2s1-row-name">
                      <span className="p2s1-rank">{r.rank}</span> {r.name}
                      <span className="p2s1-cat" data-cut={r.tag === 'CUT' || undefined}>{r.tag}</span>
                    </span>
                    <div className="p2s1-track">
                      <div className="p2s1-fill" data-lagging={r.lag || undefined} style={{ width: `${r.pct}%` }} />
                    </div>
                    <span className="p2s1-gap" data-lagging={r.lag || undefined}>{r.gap}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p2s1-right">
              <div className="p2s1-score-row">
                <div className="p2s1-score">
                  <Text className="p2s1-kicker">HARMONY</Text>
                  <span className="p2s1-score-val">91.4%</span>
                </div>
                <div className="p2s1-score">
                  <Text className="p2s1-kicker">ADONIS</Text>
                  <span className="p2s1-score-val">1.54</span>
                </div>
                <div className="p2s1-score" data-alert>
                  <Text className="p2s1-kicker">SYMMETRY</Text>
                  <span className="p2s1-score-val p2s1-score-val--alert">94.2%</span>
                </div>
              </div>

              <div className="p2s1-callout">
                <div className="p2s1-callout-head">
                  <div>
                    <Text className="p2s1-kicker">INSPECTOR // NATIVE</Text>
                    <div className="p2s1-callout-title">UPPER ARM</div>
                  </div>
                  <span className="p2s1-badge">LAG + ASYM</span>
                </div>
                <div className="p2s1-callout-mid">
                  <div className="p2s1-svg-box"><MiniSilhouette /></div>
                  <div className="p2s1-metrics">
                    <div>
                      <Text className="p2s1-lbl">ACTUAL / IDEAL</Text>
                      <Text className="p2s1-val">38.2 / 40.9 cm</Text>
                    </div>
                    <div>
                      <Text className="p2s1-lbl">FORMULA</Text>
                      <Text className="p2s1-val">1.71 × Wrist + 0.06 × Ht</Text>
                    </div>
                  </div>
                </div>
              </div>

              {/* 4-Limb Bilateral Symmetry HUD Well */}
              <div className="p2s1-sym-hud">
                <div className="p2s1-sym-head">
                  <Text className="p2s1-kicker">BILATERAL SYMMETRY HUD</Text>
                  <Text className="p2s1-kicker">1.5% DB</Text>
                </div>
                <div className="p2s1-sym-grid">
                  {LIMBS.map((l) => (
                    <div key={l.name} className="p2s1-sym-cell" data-alert={l.alert || undefined}>
                      <div className="p2s1-sym-top">
                        <span className="p2s1-sym-name">{l.name}</span>
                        <span className="p2s1-sym-delta" data-alert={l.alert || undefined}>{l.delta}</span>
                      </div>
                      <span className="p2s1-sym-lr">{l.lr} cm</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Window>
      )}
    </Stage>
  )
}

