import { Stage, Window, type Act } from '../../kit'
import { Sculpture3DCanvas, type MaterialFinish } from './Sculpture3DCanvas'
import '../phase3-figure.css'
import './materials.css'

interface MaterialCompareState {
  angle: number
  heatmap: boolean
}

const initial: MaterialCompareState = {
  angle: 22,
  heatmap: false,
}

const poster: MaterialCompareState = {
  angle: 22,
  heatmap: false,
}

async function script(a: Act<MaterialCompareState>) {
  await a.wait(1100)
  a.mark('heatmap-on')
  a.put({ heatmap: true, angle: 22 })
  await a.wait(1500)
  a.mark('back-3q')
  a.put({ heatmap: false, angle: 155 })
  await a.wait(1200)
  a.mark('reset')
  a.put({ heatmap: false, angle: 22 })
  await a.wait(900)
}

const FINISHES: ReadonlyArray<{
  finish: MaterialFinish
  code: string
  name: string
  specs: string
  note: string
}> = [
  {
    finish: 'graphite',
    code: 'ANCHOR A',
    name: 'Matte Dark Graphite',
    specs: 'ROUGH 0.68 · ALBEDO 0.12',
    note: 'Deep obsidian clay + crisp rim light; darkest neutral silhouette.',
  },
  {
    finish: 'basalt',
    code: 'MIX AB-1 (35%)',
    name: 'Basalt Slate',
    specs: 'ROUGH 0.74 · ALBEDO 0.24',
    note: 'Architectural dark stone; clear pec/ab shadow planes + vivid #FF6B1A pop.',
  },
  {
    finish: 'ash',
    code: 'MIX AB-2 (65%)',
    name: 'Cool Ash Clay',
    specs: 'ROUGH 0.78 · ALBEDO 0.45',
    note: 'Mid-light matte clay; bright sculptural muscle relief without chalk washout.',
  },
]

export default function Phase5MaterialCompare() {
  return (
    <Stage<MaterialCompareState>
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
          <Window title="muscle-size // Phase 5 · 3D Material Finish Comparison" className="p3-win">
            <div className="p3-shell">
              <header className="p3-head p3-head--card-aligned">
                <div className="p3-head-title">PHASE 5 // 3D SCULPTURE MATERIAL FINISH</div>
                <div className="p3-head-meta">
                  <span className="p3-pill">A-POSE · {Math.round(s.angle)}°</span>
                  <span className="p3-pill" data-active={!s.heatmap || undefined}>
                    NEUTRAL
                  </span>
                  <span className="p3-pill" data-active={s.heatmap || undefined}>
                    HEATMAP ON
                  </span>
                </div>
              </header>

              <div className="p5-grid">
                {FINISHES.map((opt) => (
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
