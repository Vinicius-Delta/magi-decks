import { Stage, Window, type Act } from '../../kit'
import {
  ParametricAnatomicalFigure,
  getTelemetryAtT,
  type FigureStyle,
} from '../phase3-figure-shared'
import '../phase3-figure.css'

interface HybridCompareState {
  t: number
  angle: number
  heatmap: boolean
  boost: 1 | 2
}

const initial: HybridCompareState = {
  t: 0.5,
  angle: 0,
  heatmap: true,
  boost: 1,
}

const poster: HybridCompareState = {
  t: 0.5,
  angle: 0,
  heatmap: true,
  boost: 1,
}

async function script(a: Act<HybridCompareState>) {
  await a.wait(900)
  a.mark('ideal')
  a.put({ t: 1.0, boost: 2 })
  await a.wait(1300)
  a.mark('rotate')
  a.put({ t: 0.5, boost: 1, angle: 34 })
  await a.wait(700)
  a.put({ angle: 180 })
  await a.wait(1200)
  a.mark('mono')
  a.put({ angle: 0, heatmap: false })
  await a.wait(900)
  a.mark('reset')
  a.put({ heatmap: true })
  await a.wait(900)
}

const SPECTRUM: ReadonlyArray<{
  variant: FigureStyle
  code: string
  name: string
  note: string
}> = [
  {
    variant: 'sculpted',
    code: 'OPTION A',
    name: 'Sculpted',
    note: 'Pure unified silhouette + radial glow',
  },
  {
    variant: 'hybrid-soft',
    code: 'HYBRID 1',
    name: 'Sculpted Seams',
    note: 'Unified body + curved anatomy seams + tonal wash',
  },
  {
    variant: 'hybrid-crisp',
    code: 'HYBRID 2',
    name: 'Unified Framed',
    note: 'Unified outer contour + crisp internal region borders',
  },
  {
    variant: 'segmented',
    code: 'OPTION C',
    name: 'Segmented',
    note: 'Modular detached region plates + dark channels',
  },
]

export default function Phase3FigHybridCompare() {
  return (
    <Stage<HybridCompareState>
      width={1040}
      height={535}
      compact={{ below: 760, width: 358, height: 760 }}
      theme="dark"
      initial={initial}
      poster={poster}
      script={script}
      className="p3-stage-root"
    >
      {(s, _rect, layout) => {
        const compact = layout === 'compact'
        const telemetry = getTelemetryAtT(s.t)
        const pct = Math.round(s.t * 100)
        const activeStop = s.t < 0.25 ? 'Initial' : s.t < 0.75 ? 'Current' : 'Ideal'

        return (
          <Window title="muscle-size // A ↔ C Intermediate Spectrum" className="p3-win">
            <div className="p3-shell">
              <header className="p3-head p3-head--card-aligned">
                <div className="p3-head-title">D-03 // A ↔ C INTERMEDIATE SPECTRUM</div>
                <div className="p3-head-meta">
                  <span className="p3-pill">{Math.round(s.angle)}°</span>
                  <span className="p3-pill" data-active={s.heatmap || undefined}>
                    {s.heatmap ? 'Heatmap ON' : 'Mono'}
                  </span>
                  {!compact && (
                    <span className="p3-pill" data-active={s.boost === 2 || undefined}>
                      {s.boost}x
                    </span>
                  )}
                  <span className="p3-pill" data-active>
                    {activeStop} · {telemetry.harmony}%
                  </span>
                </div>
              </header>

              <div className="p3-compare-grid p3-compare-grid--4">
                {SPECTRUM.map((opt) => (
                  <article key={opt.variant} className="p3-compare-card">
                    <div className="p3-compare-card-head">
                      <span className="p3-compare-kicker">{opt.code}</span>
                      <span className="p3-compare-name">{opt.name}</span>
                    </div>

                    <div className="p3-compare-svg-wrap">
                      <ParametricAnatomicalFigure
                        variant={opt.variant}
                        t={s.t}
                        angleDeg={s.angle}
                        heatmap={s.heatmap}
                        boost={s.boost}
                        selectedSite="arm"
                        className="p3-compare-svg"
                        showFloorRing={!compact}
                      />
                    </div>

                    {!compact && <div className="p3-compare-foot">{opt.note}</div>}
                  </article>
                ))}
              </div>

              <div className="p3-timeline">
                <div className="p3-track">
                  <div className="p3-track-fill" style={{ width: `${pct}%` }} />
                  <div className="p3-thumb" style={{ left: `${pct}%` }} />
                </div>
                <div className="p3-stops">
                  <span className="p3-stop" data-active={activeStop === 'Initial' || undefined}>
                    Initial
                  </span>
                  <span
                    className="p3-stop p3-stop--c"
                    data-active={activeStop === 'Current' || undefined}
                  >
                    Current
                  </span>
                  <span
                    className="p3-stop p3-stop--r"
                    data-active={activeStop === 'Ideal' || undefined}
                  >
                    Ideal
                  </span>
                </div>
              </div>
            </div>
          </Window>
        )
      }}
    </Stage>
  )
}
