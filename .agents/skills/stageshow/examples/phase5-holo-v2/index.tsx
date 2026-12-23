import { Stage, Window, type Act } from '../../kit'
import {
  Sculpture3DCanvas,
  type MaterialFinish,
} from '../phase5-material-compare/Sculpture3DCanvas'
import '../phase3-figure.css'
import '../phase5-material-compare/materials.css'

interface HoloV2State {
  angle: number
  heatmap: boolean
}

const initial: HoloV2State = {
  angle: 18,
  heatmap: false,
}

const poster: HoloV2State = {
  angle: 18,
  heatmap: false,
}

async function script(a: Act<HoloV2State>) {
  await a.wait(1100)
  a.mark('heatmap-on')
  a.put({ heatmap: true, angle: 18 })
  await a.wait(1500)
  a.mark('back-3q')
  a.put({ heatmap: false, angle: 155 })
  await a.wait(1200)
  a.mark('reset')
  a.put({ heatmap: false, angle: 18 })
  await a.wait(900)
}

const REF_FINISHES: ReadonlyArray<{
  finish: MaterialFinish
  code: string
  name: string
  specs: string
  note: string
}> = [
  {
    finish: 'pointCloud',
    code: 'REF 1 · MATRIX',
    name: 'Point-Cloud Field',
    specs: 'POINTS · LUMINANCE',
    note: 'Glowing anatomical vertex matrix brightest on muscle ridges; lagging particles ignite #FF6B1A.',
  },
  {
    finish: 'volLattice',
    code: 'REF 2 · PROJECTION',
    name: 'Volumetric Lattice',
    specs: 'MESH · LIGHT BEAM',
    note: 'Translucent fine wireframe + vertex nodes rising from a floor projector beam.',
  },
  {
    finish: 'xrayHalo',
    code: 'REF 3 · ANATOMY',
    name: 'X-Ray Muscle Halo',
    specs: 'FIBERS · VOID HEAD',
    note: 'Dark void head + ethereal outer silhouette halo & glowing internal muscle fibers.',
  },
]

export default function Phase5HoloV2() {
  return (
    <Stage<HoloV2State>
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
          <Window title="muscle-size // Phase 5 · Reference Hologram Explorations (v2)" className="p3-win">
            <div className="p3-shell">
              <header className="p3-head p3-head--card-aligned">
                <div className="p3-head-title">PHASE 5 // HOLOGRAM REFERENCE DIRECTIONS</div>
                <div className="p3-head-meta">
                  <span className="p3-pill">A-POSE · {Math.round(s.angle)}°</span>
                  <span className="p3-pill" data-active>
                    REF 1 · 2 · 3
                  </span>
                </div>
              </header>

              <div className="p5-grid">
                {REF_FINISHES.map((opt) => (
                  <article key={opt.finish} className="p5-card">
                    <div className="p5-card-head">
                      <div className="p5-kicker-row">
                        <span className="p3-compare-kicker">{opt.code}</span>
                        {!compact && <span className="p5-spec">{opt.specs}</span>}
                      </div>
                      <div className="p3-compare-name">{opt.name}</div>
                    </div>

                    <div className="p5-col-labels">
                      <span className="p5-col-label">NEUTRAL</span>
                      <span className="p5-col-label p5-col-label--orange">HEATMAP</span>
                    </div>

                    <div className="p5-canvas-pair">
                      <div className="p5-canvas-cell">
                        <Sculpture3DCanvas
                          finish={opt.finish}
                          angleDeg={s.angle}
                          heatmap={false}
                          className="p5-canvas"
                        />
                      </div>
                      <div className="p5-canvas-cell">
                        <Sculpture3DCanvas
                          finish={opt.finish}
                          angleDeg={s.angle}
                          heatmap={true}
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
