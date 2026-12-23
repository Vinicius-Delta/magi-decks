import { Stage, Window, type Act } from '../../kit'
import {
  Sculpture3DCanvas,
  type MaterialFinish,
} from '../phase5-material-compare/Sculpture3DCanvas'
import '../phase3-figure.css'
import '../phase5-material-compare/materials.css'

interface HoloCompareState {
  angle: number
  heatmap: boolean
}

const initial: HoloCompareState = {
  angle: 22,
  heatmap: false,
}

const poster: HoloCompareState = {
  angle: 22,
  heatmap: false,
}

async function script(a: Act<HoloCompareState>) {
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

const HOLO_FINISHES: ReadonlyArray<{
  finish: MaterialFinish
  code: string
  name: string
  specs: string
  note: string
}> = [
  {
    finish: 'holo',
    code: 'OPTION H1',
    name: 'Biometric Hologram',
    specs: 'FRESNEL · SCANLINE',
    note: 'Translucent obsidian shell + luminous white rim & micro-scanlines; #FF6B1A thermal field.',
  },
  {
    finish: 'lidar',
    code: 'OPTION H2',
    name: 'LiDAR Topographic',
    specs: 'ISO-RINGS · CALIPER',
    note: 'Matte obsidian core wrapped in 3D circumferential elevation rings like a laser body scan.',
  },
  {
    finish: 'thermalGlass',
    code: 'OPTION H3',
    name: 'Smoked Thermal Glass',
    specs: 'FROSTED · SUBSURFACE',
    note: 'Smoked architectural glass with sharp edge refraction & internal #FF6B1A muscle glow.',
  },
]

export default function Phase5HologramCompare() {
  return (
    <Stage<HoloCompareState>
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
          <Window title="muscle-size // Phase 5 · Holographic & Optical Shader Exploration" className="p3-win">
            <div className="p3-shell">
              <header className="p3-head p3-head--card-aligned">
                <div className="p3-head-title">PHASE 5 // HOLOGRAPHIC &amp; OPTICAL SHADERS</div>
                <div className="p3-head-meta">
                  <span className="p3-pill">A-POSE · {Math.round(s.angle)}°</span>
                  <span className="p3-pill" data-active>
                    SWISS DARK OPTICS
                  </span>
                </div>
              </header>

              <div className="p5-grid">
                {HOLO_FINISHES.map((opt) => (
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
