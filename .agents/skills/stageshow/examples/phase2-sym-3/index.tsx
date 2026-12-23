import { Stage, Text, Window } from '../../kit'
import './sym-3.css'

// Symmetry Option 3: Inline Symmetry Badges directly on Scrub List rows + Roomier Callout Inspector.

function MiniSilhouette() {
  return (
    <svg viewBox="0 0 64 84" className="p2s3-svg" aria-hidden="true">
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
  { rank: '#3', name: 'Upper Arm', tag: 'GAIN', sym: 'Δ3.3%', symAlert: true, pct: 93.4, gap: '-2.7 cm', lag: true, selected: true },
  { rank: '#4', name: 'Forearm', tag: 'GAIN', sym: 'Δ1.9%', symAlert: true, pct: 94.2, gap: '-1.9 cm', lag: true },
  { rank: '#5', name: 'Chest', tag: 'GAIN', pct: 97.6, gap: '-2.4 cm', lag: true },
  { rank: '#6', name: 'Thigh', tag: 'GAIN', sym: 'Δ0.9%', symAlert: false, pct: 95.7, gap: '-2.6 cm', lag: true },
  { rank: '#7', name: 'Calf', tag: 'GAIN', sym: 'Δ0.7%', symAlert: false, pct: 99.5, gap: 'ON TARGET', lag: false },
]

export default function Phase2Sym3() {
  return (
    <Stage width={760} height={470} theme="dark" initial={{}} className="p2s3">
      {() => (
        <Window title="Symmetry 3 // Inline Scrub Badges + Roomier Callout" className="p2s3-win">
          <div className="p2s3-body">
            <div className="p2s3-left">
              <div className="p2s3-left-head">
                <div>
                  <Text className="p2s3-kicker">GAP & SYMMETRY // ALL SITES</Text>
                  <div className="p2s3-hero">93.4% <span>-2.7 CM · Δ3.3%</span></div>
                </div>
                <div className="p2s3-filters">
                  <span className="p2s3-pill" data-active>All</span>
                  <span className="p2s3-pill">Gain</span>
                  <span className="p2s3-pill">Cut</span>
                </div>
              </div>

              <div className="p2s3-rows">
                {ROWS.map((r) => (
                  <div key={r.name} className="p2s3-row" data-selected={r.selected || undefined}>
                    <span className="p2s3-row-name">
                      <span className="p2s3-rank">{r.rank}</span> {r.name}
                      <span className="p2s3-cat" data-cut={r.tag === 'CUT' || undefined}>{r.tag}</span>
                    </span>
                    <div className="p2s3-track">
                      <div className="p2s3-fill" data-lagging={r.lag || undefined} style={{ width: `${r.pct}%` }} />
                    </div>
                    <span className="p2s3-sym-col" data-alert={r.symAlert || undefined}>
                      {r.sym ?? '—'}
                    </span>
                    <span className="p2s3-gap" data-lagging={r.lag || undefined}>{r.gap}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p2s3-right">
              <div className="p2s3-score-row">
                <div className="p2s3-score">
                  <Text className="p2s3-kicker">HARMONY</Text>
                  <span className="p2s3-score-val">91.4%</span>
                </div>
                <div className="p2s3-score">
                  <Text className="p2s3-kicker">ADONIS</Text>
                  <span className="p2s3-score-val">1.54</span>
                </div>
                <div className="p2s3-score" data-alert>
                  <Text className="p2s3-kicker">SYMMETRY</Text>
                  <span className="p2s3-score-val p2s3-score-val--alert">94.2%</span>
                </div>
              </div>

              <div className="p2s3-callout">
                <div className="p2s3-callout-head">
                  <div>
                    <Text className="p2s3-kicker">CALLOUT // INSPECTOR</Text>
                    <div className="p2s3-callout-title">UPPER ARM</div>
                  </div>
                  <span className="p2s3-badge">LAG + ASYM</span>
                </div>

                <div className="p2s3-callout-mid">
                  <div className="p2s3-svg-box"><MiniSilhouette /></div>
                  <div className="p2s3-metrics">
                    <div>
                      <Text className="p2s3-lbl">ACTUAL / IDEAL</Text>
                      <Text className="p2s3-val">38.2 / 40.9 cm</Text>
                    </div>
                    <div>
                      <Text className="p2s3-lbl">BILATERAL L / R</Text>
                      <Text className="p2s3-val p2s3-val--alert">38.2 · 39.5 cm</Text>
                    </div>
                    <div>
                      <Text className="p2s3-lbl">ASYMMETRY (1.5% DB)</Text>
                      <Text className="p2s3-val p2s3-val--alert">Δ 3.3% · Weakest L</Text>
                    </div>
                  </div>
                </div>

                <div className="p2s3-formula">
                  <Text className="p2s3-kicker">CASEY BUTT FORMULA // NATIVE</Text>
                  <Text className="p2s3-formula-txt">1.71 × Wrist + 0.06 × Height</Text>
                  <Text className="p2s3-cue">Flexed peak · full biceps contraction</Text>
                </div>
              </div>
            </div>
          </div>
        </Window>
      )}
    </Stage>
  )
}

