import { Stage, Window, type Act } from '../../kit'
import {
  Sculpture3DCanvas,
  type MaterialFinish,
} from '../phase5-material-compare/Sculpture3DCanvas'
import '../phase3-figure.css'
import '../phase5-material-compare/materials.css'

interface LatticeTintState {
  angle: number
}

const initial: LatticeTintState = { angle: 18 }
const poster: LatticeTintState = { angle: 18 }

async function script(a: Act<LatticeTintState>) {
  await a.wait(1200)
  a.mark('back-3q')
  a.put({ angle: 155 })
  await a.wait(1400)
  a.mark('reset')
  a.put({ angle: 18 })
  await a.wait(900)
}

const TINTS: ReadonlyArray<{
  finish: MaterialFinish
  code: string
  name: string
  specs: string
  note: string
}> = [
  {
    finish: 'volLattice',
    code: 'TINT 1 · RECOMMENDED',
    name: 'Cool Ice-Silver',
    specs: '#DCEBFF · #8DB8FF',
    note: 'Subtle glacial hologram glow; crisp cool-vs-warm contrast when #FF6B1A ignites.',
  },
  {
    finish: 'latticeMono',
    code: 'TINT 2 · STRICT SWISS',
    name: 'Pure Monochrome',
    specs: '#FFFFFF · #CACAC7',
    note: 'Zero blue tint; 100% faithful to DESIGN.md strict 4-color Swiss Dark palette.',
  },
  {
    finish: 'latticeBlue',
    code: 'TINT 3 · SCI-FI',
    name: 'Deep Hologram Blue',
    specs: '#38BDF8 · #60A5FA',
    note: 'Vibrant cyan-blue Reference 2 projection beam + high-contrast #FF6B1A alerts.',
  },
]

export default function Phase5LatticeTints() {
  return (
    <Stage<LatticeTintState>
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
          <Window title="muscle-size // Phase 5 · Volumetric Lattice Tint Comparison" className="p3-win">
            <div className="p3-shell">
              <header className="p3-head p3-head--card-aligned">
                <div className="p3-head-title">PHASE 5 // VOLUMETRIC LATTICE BASE TINT</div>
                <div className="p3-head-meta">
                  <span className="p3-pill">A-POSE · {Math.round(s.angle)}°</span>
                  <span className="p3-pill" data-active>
                    REF 2 · 3 TINTS
                  </span>
                </div>
              </header>

              <div className="p5-grid">
                {TINTS.map((opt) => (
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
