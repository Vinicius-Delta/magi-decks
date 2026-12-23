import { Badge, Bar, Roll, Stage, Text, Window, type Act } from '../../kit'
import './caliper.css'

// Option 3: Clinical Caliper & Bilateral Inspector (Light Swiss Anthropometry).
// Pairs a frame-anchored limb priority table with a straddling Bilateral Symmetry
// satellite card that visualizes the 1.5% tape-measurement noise deadband (D-12, D-13).
// Clicking from Arm (3.3% significant asymmetry) to Thigh (1.2% within deadband)
// shows how deadband filtering separates real imbalances from measurement noise.

type LimbKey = 'arm' | 'forearm' | 'thigh' | 'calf'
type S = { limb: LimbKey }

const initial: S = { limb: 'arm' }
const poster: S = { limb: 'thigh' }

const LIMBS: Record<LimbKey, {
  name: string
  rank: string
  left: string
  right: string
  weakest: string
  ideal: string
  gap: string
  diffCm: string
  asymPct: string
  asymNum: number
  status: 'Significant' | 'Mild' | 'Symmetrical'
  tone: 'warning' | 'success'
  note: string
}> = {
  arm: {
    name: 'Arm',
    rank: '#2',
    left: '38.2 cm',
    right: '39.5 cm',
    weakest: '38.2 cm',
    ideal: '40.9 cm',
    gap: '−2.7 cm',
    diffCm: '1.3 cm',
    asymPct: '3.3%',
    asymNum: 3.3,
    status: 'Significant',
    tone: 'warning',
    note: 'Exceeds 1.5% deadband · Anchored on L',
  },
  forearm: {
    name: 'Forearm',
    rank: '#3',
    left: '30.6 cm',
    right: '31.3 cm',
    weakest: '30.6 cm',
    ideal: '32.7 cm',
    gap: '−2.1 cm',
    diffCm: '0.7 cm',
    asymPct: '2.2%',
    asymNum: 2.2,
    status: 'Mild',
    tone: 'warning',
    note: 'Mild asymmetry (1.5%–3.0%)',
  },
  thigh: {
    name: 'Thigh',
    rank: '#5',
    left: '56.8 cm',
    right: '57.5 cm',
    weakest: '56.8 cm',
    ideal: '60.2 cm',
    gap: '−3.4 cm',
    diffCm: '0.7 cm',
    asymPct: '1.2%',
    asymNum: 1.2,
    status: 'Symmetrical',
    tone: 'success',
    note: 'Within 1.5% noise deadband · 100% score',
  },
  calf: {
    name: 'Calf',
    rank: '#6',
    left: '38.6 cm',
    right: '38.9 cm',
    weakest: '38.6 cm',
    ideal: '40.3 cm',
    gap: '−1.7 cm',
    diffCm: '0.3 cm',
    asymPct: '0.8%',
    asymNum: 0.8,
    status: 'Symmetrical',
    tone: 'success',
    note: 'Within 1.5% noise deadband · 100% score',
  },
}

const ORDER: LimbKey[] = ['arm', 'forearm', 'thigh', 'calf']

async function script(a: Act<S>) {
  await a.wait(900)
  a.mark('thigh')
  await a.click({ at: 'row-thigh', x: 0.85, y: 0.55 })
  a.put({ limb: 'thigh' })
  await a.move(a.layout === 'compact' ? { x: 215, y: 82 } : { x: 640, y: 120 }, { duration: 500 })
  await a.wait(2400)
  a.mark('reset')
  await a.click({ at: 'row-arm', x: 0.85, y: 0.55 })
  a.put({ limb: 'arm' })
  await a.move(a.layout === 'compact' ? { x: 215, y: 82 } : { x: 640, y: 120 }, { duration: 500 })
  await a.wait(1500)
}

function SymmetryCard({ limb, compact }: { limb: LimbKey; compact: boolean }) {
  const d = LIMBS[limb]
  const meterPct = Math.min(100, (d.asymNum / 4.5) * 100)
  return (
    <section className={`p1c-sat${compact ? ' p1c-sat--compact' : ''}`}>
      <div className="p1c-sat__head">
        <div>
          <Text className="p1c-sat__kicker">Symmetry · D-12</Text>
          <div className="p1c-sat__title">
            <Roll variant="fade">{d.name}</Roll>
          </div>
        </div>
        <Badge tone={d.tone} className="p1c-sat__badge">
          <Roll variant="fade">{d.status}</Roll>
        </Badge>
      </div>

      <div className="p1c-sat__sides">
        <div className="p1c-side">
          <Text className="p1c-side__lbl">Left</Text>
          <span className="p1c-side__val">
            <Roll>{d.left}</Roll>
          </span>
        </div>
        <div className="p1c-side">
          <Text className="p1c-side__lbl">Right</Text>
          <span className="p1c-side__val">
            <Roll>{d.right}</Roll>
          </span>
        </div>
      </div>

      <div className="p1c-deadband">
        <div className="p1c-deadband__row">
          <Text className="p1c-deadband__lbl">Imbalance</Text>
          <span className="p1c-deadband__val" data-tone={d.tone}>
            <Roll align="end">{d.asymPct}</Roll>
          </span>
        </div>
        <div className="p1c-deadband__track">
          <div className="p1c-deadband__fill" data-tone={d.tone} style={{ width: `${meterPct}%` }} />
          {/* 1.5% deadband threshold marker at 33.3% of 4.5% scale */}
          <span className="p1c-deadband__mark" />
        </div>
      </div>
      <div className="p1c-sat__foot">
        <span className="p1c-deadband__note">
          <Roll variant="fade">{d.note}</Roll>
        </span>
      </div>
    </section>
  )
}

export default function Phase1Caliper() {
  return (
    <Stage<S>
      width={740}
      height={440}
      compact={{ below: 740, width: 358, height: 342 }}
      theme="light"
      initial={initial}
      poster={poster}
      script={script}
      cursor={{ at: { wide: { x: 640, y: 120 }, compact: { x: 215, y: 82 } }, style: 'arrow' }}
      className="p1c"
    >
      {(s, _rect, layout) => {
        const compact = layout === 'compact'
        const rows = compact ? (['arm', 'thigh'] as LimbKey[]) : ORDER
        return (
          <>
            <Window title={compact ? 'Gaps & Symmetry' : 'Gaps & Symmetry — Casey Butt 95%'} className="p1c-win">
              <div className="p1c-shell">
                {!compact && (
                  <aside className="p1c-side-rail">
                    <Text className="p1c-rail-title">Bone Frame</Text>
                    <div className="p1c-anchors">
                      <div className="p1c-anchor">
                        <Text className="p1c-anchor__k">Height</Text>
                        <Text className="p1c-anchor__v">178.0 cm</Text>
                      </div>
                      <div className="p1c-anchor">
                        <Text className="p1c-anchor__k">Wrist</Text>
                        <Text className="p1c-anchor__v">17.5 cm</Text>
                      </div>
                      <div className="p1c-anchor">
                        <Text className="p1c-anchor__k">Ankle</Text>
                        <Text className="p1c-anchor__v">22.5 cm</Text>
                      </div>
                    </div>
                    <div className="p1c-rail-filler">
                      <Bar w={84} h={7} r={3.5} tone={2} />
                      <Bar w={64} h={7} r={3.5} tone={1} />
                      <Bar w={76} h={7} r={3.5} tone={1} />
                    </div>
                  </aside>
                )}

                <div className="p1c-main">
                  <div className="p1c-header">
                    <div>
                      <Text className="p1c-title">Bilateral Limbs</Text>
                      <Text className="p1c-sub">Weakest side anchored · min(L, R)</Text>
                    </div>
                    <Badge tone="neutral" className="p1c-score-pill">Symmetry 94.2%</Badge>
                  </div>

                  <div className="p1c-table">
                    {rows.map((key) => {
                      const row = LIMBS[key]
                      const selected = s.limb === key
                      return (
                        <div
                          key={key}
                          className="p1c-row"
                          data-selected={selected || undefined}
                          data-target={`row-${key}`}
                          data-cursor="pointer"
                        >
                          <div className="p1c-row__who">
                            <Text className="p1c-row__rank">{row.rank}</Text>
                            <Text className="p1c-row__name">{row.name}</Text>
                          </div>
                          {!compact && <Text className="p1c-row__weak">{row.weakest}</Text>}
                          <Text className="p1c-row__gap">{row.gap}</Text>
                          <span className="p1c-row__asym" data-tone={row.tone}>{row.asymPct}</span>
                        </div>
                      )
                    })}
                    {!compact && (
                      <>
                        <div className="p1c-row p1c-row--filler">
                          <Bar w={74} h={7} r={3.5} tone={2} />
                          <Bar w={48} h={7} r={3.5} tone={1} />
                          <Bar w={48} h={7} r={3.5} tone={1} />
                          <Bar w={32} h={7} r={3.5} tone={2} />
                        </div>
                        <div className="p1c-row p1c-row--filler">
                          <Bar w={64} h={7} r={3.5} tone={2} />
                          <Bar w={48} h={7} r={3.5} tone={1} />
                          <Bar w={48} h={7} r={3.5} tone={1} />
                          <Bar w={32} h={7} r={3.5} tone={2} />
                        </div>
                      </>
                    )}
                  </div>

                  {compact && <SymmetryCard limb={s.limb} compact={true} />}
                </div>
              </div>
            </Window>

            {!compact && <SymmetryCard limb={s.limb} compact={false} />}
          </>
        )
      }}
    </Stage>
  )
}
