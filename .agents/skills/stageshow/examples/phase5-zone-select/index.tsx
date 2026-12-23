import { Stage, Window, type Act } from '../../kit'
import {
  Sculpture3DCanvas,
  type SelectMode,
} from '../phase5-material-compare/Sculpture3DCanvas'
import '../phase3-figure.css'
import '../phase5-material-compare/materials.css'

interface ZoneSelectState {
  angle: number
}

const initial: ZoneSelectState = { angle: 20 }
const poster: ZoneSelectState = { angle: 20 }

async function script(a: Act<ZoneSelectState>) {
  await a.wait(1200)
  a.mark('angle-2')
  a.put({ angle: -24 })
  await a.wait(1200)
  a.mark('reset')
  a.put({ angle: 20 })
  await a.wait(900)
}

const SELECT_OPTIONS: ReadonlyArray<{
  selectMode: SelectMode
  code: string
  name: string
  specs: string
  note: string
}> = [
  {
    selectMode: 'caliperRing',
    code: 'OPTION 1 · RECOMMENDED',
    name: '3D Caliper Tape Ring',
    specs: 'LANDMARK RING · BOOST',
    note: 'Glowing 3D tape-measure ring around the selected landmark (Chest) + subtle zone boost.',
  },
  {
    selectMode: 'focusDim',
    code: 'OPTION 2 · SPOTLIGHT',
    name: 'Focus Dim + Rim Boost',
    specs: 'DIM 48% · RIM 1.4×',
    note: 'Dims unselected body zones so the tapped muscle stands out with a bright Fresnel rim.',
  },
  {
    selectMode: 'subtleBoost',
    code: 'OPTION 3 · MINIMAL',
    name: 'Subtle Luminance Boost',
    specs: 'NO RING · NO DIM',
    note: 'Keeps the full hologram evenly lit and gently brightens the selected zone only.',
  },
]

export default function Phase5ZoneSelect() {
  return (
    <Stage<ZoneSelectState>
      width={1040}
      height={590}
      compact={{ below: 760, width: 358, height: 820 }}
      theme="dark"
      initial={initial}
      poster={poster}
      script={script}
      className="p3-stage-root"
    >
      {(s, _rect, layout) => {
        const compact = layout === 'compact'
        return (
          <Window title="muscle-size // Phase 5 · Selected Muscle Zone Highlight" className="p3-win">
            <div className="p3-shell">
              <header className="p3-head p3-head--card-aligned">
                <div className="p3-head-title">PHASE 5 // ACTIVE ZONE SELECTION (CHEST)</div>
                <div className="p3-head-meta">
                  <span className="p3-pill">VOLUMETRIC LATTICE · RING + BEAM</span>
                  <span className="p3-pill" data-active>
                    SELECTED: CHEST
                  </span>
                </div>
              </header>

              <div className="p5-grid">
                {SELECT_OPTIONS.map((opt) => (
                  <article key={opt.selectMode} className="p5-card">
                    <div className="p5-card-head">
                      <div className="p5-kicker-row">
                        <span className="p3-compare-kicker">{opt.code}</span>
                        {!compact && <span className="p5-spec">{opt.specs}</span>}
                      </div>
                      <div className="p3-compare-name">{opt.name}</div>
                    </div>

                    <div className="p5-col-labels">
                      <span className="p5-col-label">NEUTRAL</span>
                      <span className="p5-col-label p5-col-label--orange">HEATMAP ON</span>
                    </div>

                    <div className="p5-canvas-pair">
                      <div className="p5-canvas-cell">
                        <Sculpture3DCanvas
                          finish="latticeMono"
                          angleDeg={s.angle}
                          heatmap={false}
                          beamMode="subtle"
                          selectMode={opt.selectMode}
                          className="p5-canvas"
                        />
                      </div>
                      <div className="p5-canvas-cell">
                        <Sculpture3DCanvas
                          finish="latticeMono"
                          angleDeg={s.angle}
                          heatmap={true}
                          beamMode="subtle"
                          selectMode={opt.selectMode}
                          className="p5-canvas"
                        />
                      </div>
                    </div>

                    {!compact && <div className="p3-compare-foot">{opt.note}</div>}
                  </article>
                ))}
              </div>
            </div>
          </Window>
        )
      }}
    </Stage>
  )
}
