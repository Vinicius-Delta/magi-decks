import { Stage, Window, type Act } from '../kit'
import {
  ParametricAnatomicalFigure,
  getTelemetryAtT,
  type FigureStyle,
  type SiteId,
} from './phase3-figure-shared'
import './phase3-figure.css'

export interface StudioSceneState {
  t: number
  angle: number
  camLabel: 'Front' | 'Back' | 'Left' | 'Right' | '360°'
  heatmap: boolean
  boost: 1 | 2
  selectedSite: SiteId
}

const initial: StudioSceneState = {
  t: 0.5,
  angle: 0,
  camLabel: 'Front',
  heatmap: true,
  boost: 1,
  selectedSite: 'arm',
}

const poster: StudioSceneState = {
  t: 0.5,
  angle: 0,
  camLabel: 'Front',
  heatmap: true,
  boost: 1,
  selectedSite: 'arm',
}

async function script(a: Act<StudioSceneState>) {
  await a.wait(850)
  // Beat 1: Scrub Current -> Ideal (with 2x visual boost)
  a.mark('ideal')
  a.put({ t: 1.0, boost: 2, selectedSite: 'shoulders' })
  await a.wait(1350)
  // Beat 2: Back to Current 1x and rotate 3/4 -> Back
  a.mark('rotate-back')
  a.put({ t: 0.5, boost: 1, angle: 34, camLabel: '360°', selectedSite: 'arm' })
  await a.wait(700)
  a.put({ angle: 180, camLabel: 'Back', selectedSite: 'shoulders' })
  await a.wait(1200)
  // Beat 3: Scrub Back to Initial (t=0.0) in Front view, then Mono vs Heatmap
  a.mark('initial')
  a.put({ angle: 0, camLabel: 'Front', t: 0.0, selectedSite: 'chest' })
  await a.wait(1100)
  a.mark('reset')
  a.put({ t: 0.5, heatmap: false })
  await a.wait(650)
  a.put({ heatmap: true, selectedSite: 'arm' })
  await a.wait(900)
}

const CAMERA_PRESETS: ReadonlyArray<StudioSceneState['camLabel']> = [
  'Front',
  'Back',
  'Left',
  'Right',
  '360°',
]

export function Studio3DExploration({
  variant,
  title,
}: {
  variant: FigureStyle
  title: string
}) {
  return (
    <Stage<StudioSceneState>
      width={800}
      height={515}
      compact={{ below: 760, width: 358, height: 530 }}
      theme="dark"
      initial={initial}
      poster={poster}
      script={script}
      className="p3-stage-root"
    >
      {(s, _rect, layout) => {
        const compact = layout === 'compact'
        const telemetry = getTelemetryAtT(s.t)
        const site = telemetry.sites[s.selectedSite]
        const pct = Math.round(s.t * 100)
        const activeStop = s.t < 0.25 ? 'Initial' : s.t < 0.75 ? 'Current' : 'Ideal'

        return (
          <Window title={`muscle-size // ${title}`} className="p3-win">
            <div className="p3-shell">
              <header className="p3-head">
                <div className="p3-head-title">{title}</div>
                <div className="p3-head-meta">
                  <span className="p3-pill">Casey Butt ▾</span>
                  <span className="p3-pill" data-active>
                    HARMONY {telemetry.harmony}%
                  </span>
                </div>
              </header>

              <div className="p3-studio-split">
                <div className="p3-studio-stage">
                  <div className="p3-hud-bar">
                    {compact ? (
                      <span className="p3-pill">{s.camLabel} ▾</span>
                    ) : (
                      <div className="p3-cam-group">
                        {CAMERA_PRESETS.map((preset) => (
                          <span
                            key={preset}
                            className="p3-pill"
                            data-active={s.camLabel === preset || undefined}
                          >
                            {preset}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="p3-toggle-group">
                      <span
                        className="p3-pill"
                        data-active={s.heatmap || undefined}
                      >
                        Heatmap
                      </span>
                      <span
                        className="p3-pill"
                        data-active={s.boost === 2 || undefined}
                      >
                        {s.boost}x
                      </span>
                    </div>
                  </div>

                  <div className="p3-figure-well">
                    <span className="p3-angle-badge">
                      {Math.round(s.angle)}° · {activeStop.toUpperCase()}
                    </span>
                    <ParametricAnatomicalFigure
                      variant={variant}
                      t={s.t}
                      angleDeg={s.angle}
                      heatmap={s.heatmap}
                      boost={s.boost}
                      selectedSite={s.selectedSite}
                      className="p3-figure-svg"
                    />
                  </div>

                  {s.heatmap && (
                    <div className="p3-legend">
                      <span className="p3-legend-item">
                        <span className="p3-swatch p3-swatch--target" />
                        On Target
                      </span>
                      <span className="p3-legend-item">
                        <span className="p3-swatch p3-swatch--lag" />
                        Lag / Excess
                      </span>
                      <span className="p3-legend-item">
                        <span className="p3-swatch p3-swatch--asym" />
                        Asym Δ &gt; 1.5%
                      </span>
                    </div>
                  )}

                  {compact && (
                    <div className="p3-mobile-hud">
                      <div className="p3-mobile-zone-l">
                        <span className="p3-kicker">ACTIVE ZONE</span>
                        <span className="p3-zone-title">{site.label}</span>
                      </div>
                      <div className="p3-mobile-zone-r">
                        <div className="p3-kv-v">
                          {site.actual} / {site.ideal}
                        </div>
                        <div
                          className="p3-kv-v"
                          data-alert={site.status !== 'target' || undefined}
                        >
                          {site.gap}
                          {site.asymDelta ? ` · L ${site.asymDelta}` : ''}
                        </div>
                      </div>
                    </div>
                  )}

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

                {!compact && (
                  <aside className="p3-rail">
                    <div>
                      <div className="p3-kicker">HARMONY</div>
                      <div className="p3-hero-num">{telemetry.harmony}%</div>
                      <div className="p3-sub-stats">
                        <div>
                          <div className="p3-kicker">ADONIS</div>
                          <div className="p3-sub-val">{telemetry.adonis}</div>
                        </div>
                        <div>
                          <div className="p3-kicker">SYMMETRY</div>
                          <div
                            className="p3-sub-val"
                            data-alert={telemetry.asymActive || undefined}
                          >
                            {telemetry.symmetry}%
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="p3-rail-div">
                      <div className="p3-kicker">ACTIVE ZONE</div>
                      <div className="p3-zone-title">{site.label}</div>
                      <div className="p3-kv">
                        <span className="p3-kv-k">Actual / Ideal</span>
                        <span className="p3-kv-v">
                          {site.actual} / {site.ideal}
                        </span>
                      </div>
                      <div className="p3-kv">
                        <span className="p3-kv-k">Gap</span>
                        <span
                          className="p3-kv-v"
                          data-alert={site.status !== 'target' || undefined}
                        >
                          {site.gap}
                        </span>
                      </div>
                      <div className="p3-kv">
                        <span className="p3-kv-k">L / R Δ%</span>
                        <span
                          className="p3-kv-v"
                          data-alert={Boolean(site.weakerSide) || undefined}
                        >
                          {site.asymDelta
                            ? `${site.asymDelta}${site.weakerSide ? ` (${site.weakerSide} weak)` : ''}`
                            : 'Balanced'}
                        </span>
                      </div>
                    </div>

                    <div className="p3-rail-div">
                      <div className="p3-kicker">KEYFRAMES</div>
                      <div
                        className="p3-kf-row"
                        data-active={activeStop === 'Initial' || undefined}
                      >
                        <span>Initial</span>
                        <span>2026-08-12</span>
                      </div>
                      <div
                        className="p3-kf-row"
                        data-active={activeStop === 'Current' || undefined}
                      >
                        <span>{activeStop === 'Current' ? '▸ Current' : 'Current'}</span>
                        <span>2026-11-21</span>
                      </div>
                      <div
                        className="p3-kf-row"
                        data-active={activeStop === 'Ideal' || undefined}
                      >
                        <span>{activeStop === 'Ideal' ? '▸ Ideal' : 'Ideal'}</span>
                        <span>Casey Butt</span>
                      </div>
                    </div>
                  </aside>
                )}
              </div>
            </div>
          </Window>
        )
      }}
    </Stage>
  )
}
