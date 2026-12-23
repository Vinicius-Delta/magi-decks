import { Stage, Window, type Act } from '../../kit'
import {
  Sculpture3DCanvas,
  type BeamMode,
} from '../phase5-material-compare/Sculpture3DCanvas'
import '../phase3-figure.css'
import '../phase5-material-compare/materials.css'

interface FloorBeamState {
  angle: number
}

const initial: FloorBeamState = { angle: 16 }
const poster: FloorBeamState = { angle: 16 }

async function script(a: Act<FloorBeamState>) {
  await a.wait(1200)
  a.mark('back-3q')
  a.put({ angle: 155 })
  await a.wait(1400)
  a.mark('reset')
  a.put({ angle: 16 })
  await a.wait(900)
}

const BEAM_OPTIONS: ReadonlyArray<{
  beamMode: BeamMode
  code: string
  name: string
  specs: string
  note: string
}> = [
  {
    beamMode: 'subtle',
    code: 'OPTION 1 · RECOMMENDED',
    name: 'Ring + Subtle Beam',
    specs: 'CONICAL · LOW OPACITY',
    note: 'Calibrated turntable ring + gentle upward glow shifting mono → blue without obscuring calves.',
  },
  {
    beamMode: 'ringOnly',
    code: 'OPTION 2 · MINIMAL',
    name: 'Calibrated Ring Only',
    specs: 'NO BEAM · PITCH BLACK',
    note: 'Cleanest Swiss Dark minimalism: sharp circular floor caliper + ticks on pure #000000.',
  },
  {
    beamMode: 'fullBeam',
    code: 'OPTION 3 · CINEMATIC',
    name: 'Full Projector Beam',
    specs: 'EMITTER · LIGHT RAYS',
    note: 'Luminous floor emitter disc + pronounced Reference 2 upward holographic projection rays.',
  },
]

export default function Phase5FloorBeam() {
  return (
    <Stage<FloorBeamState>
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
          <Window title="muscle-size // Phase 5 · Floor Ring & Volumetric Beam" className="p3-win">
            <div className="p3-shell">
              <header className="p3-head p3-head--card-aligned">
                <div className="p3-head-title">PHASE 5 // FLOOR RING &amp; PROJECTOR BEAM</div>
                <div className="p3-head-meta">
                  <span className="p3-pill">CURRENT (MONO) → IDEAL (BLUE)</span>
                </div>
              </header>

              <div className="p5-grid">
                {BEAM_OPTIONS.map((opt) => (
                  <article key={opt.beamMode} className="p5-card">
                    <div className="p5-card-head">
                      <div className="p5-kicker-row">
                        <span className="p3-compare-kicker">{opt.code}</span>
                        {!compact && <span className="p5-spec">{opt.specs}</span>}
                      </div>
                      <div className="p3-compare-name">{opt.name}</div>
                    </div>

                    <div className="p5-col-labels">
                      <span className="p5-col-label">CURRENT · MONO</span>
                      <span className="p5-col-label" style={{ color: '#60A5FA' }}>
                        IDEAL · BLUE
                      </span>
                    </div>

                    <div className="p5-canvas-pair">
                      <div className="p5-canvas-cell">
                        <Sculpture3DCanvas
                          finish="latticeMono"
                          angleDeg={s.angle}
                          heatmap={true}
                          beamMode={opt.beamMode}
                          className="p5-canvas"
                        />
                      </div>
                      <div className="p5-canvas-cell">
                        <Sculpture3DCanvas
                          finish="latticeBlue"
                          angleDeg={s.angle}
                          heatmap={false}
                          beamMode={opt.beamMode}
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
