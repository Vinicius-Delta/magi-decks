import { BarChart3, Camera, ChevronRight, Clock, Plus, User } from 'lucide-react'
import { Stage, Window } from '../../kit'
import './logs-fab.css'

const OPTIONS = [
  {
    id: 1,
    kicker: 'OPTION 1 // RECOMMENDED',
    name: 'White Pill FAB',
    desc: 'High-contrast #FFFFFF capsule bottom-right with dark halo; clear & unmistakable.',
  },
  {
    id: 2,
    kicker: 'OPTION 2 // MINIMAL',
    name: 'Compact Circle +',
    desc: '38px circular + button; smallest footprint over Timeline Rail cards.',
  },
  {
    id: 3,
    kicker: 'OPTION 3 // FULL BAR',
    name: 'Floating Bottom Bar',
    desc: 'Full-width floating CTA over a soft bottom fade; zero right-corner crowding.',
  },
  {
    id: 4,
    kicker: 'OPTION 4 // DUAL ACTION',
    name: 'Split Log + Photo',
    desc: 'White "+ Log" primary pill paired with a quick Camera icon for pose check-ins.',
  },
  {
    id: 5,
    kicker: 'OPTION 5 // SWISS SPEC',
    name: 'Sharp Framed Pill',
    desc: '4px-radius #181817 dark pill with crisp white border & inverted + square.',
  },
] as const

function PhoneChrome({ fabId }: { fabId: number }) {
  return (
    <div className="lfc-phone">
      <div className="lfc-appbar">
        <div className="lfc-appbar-title">LOGS</div>
        <div className="lfc-appbar-actions">
          <span className="lfc-model-pill">Adonis 1.618</span>
        </div>
      </div>

      <div className="lfc-feed-wrap">
        <div className="lfc-feed">
          <div className="lfc-month">
            <div className="lfc-month-name">NOVEMBER</div>
            <div className="lfc-month-count">3 LOGS</div>
          </div>

          <div className="lfc-timeline">
            <div className="lfc-entry" data-current>
              <span className="lfc-dot" />
              <div className="lfc-entry-head">
                <div className="lfc-entry-left">
                  <span className="lfc-date">NOV 22</span>
                  <span className="lfc-badge" data-kind="current">
                    CURRENT
                  </span>
                </div>
                <span className="lfc-ago">2 days ago</span>
              </div>
              <div className="lfc-stat-row">
                <div className="lfc-stat-cell">
                  <span className="lfc-stat-k">WEIGHT</span>
                  <span className="lfc-stat-v">77.5 kg</span>
                </div>
                <div className="lfc-stat-cell">
                  <span className="lfc-stat-k">BODYFAT</span>
                  <span className="lfc-stat-v">16.5%</span>
                </div>
              </div>
              <div className="lfc-pose-btn">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Camera size={11} strokeWidth={1.8} />
                  0/6 Poses
                </span>
                <ChevronRight size={11} strokeWidth={2} />
              </div>
            </div>

            <div className="lfc-entry">
              <span className="lfc-dot" />
              <div className="lfc-entry-head">
                <div className="lfc-entry-left">
                  <span className="lfc-date">NOV 21</span>
                </div>
                <span className="lfc-ago">3 days ago</span>
              </div>
              <div className="lfc-stat-row">
                <div className="lfc-stat-cell">
                  <span className="lfc-stat-k">THIGHS</span>
                  <span className="lfc-stat-v">58.5 cm</span>
                </div>
              </div>
              <div className="lfc-comment">
                280-char comments and 60ch cues wrap cleanly inside borders.
              </div>
            </div>

            <div className="lfc-entry">
              <span className="lfc-dot" />
              <div className="lfc-entry-head">
                <div className="lfc-entry-left">
                  <span className="lfc-date">NOV 19</span>
                  <span className="lfc-badge" data-kind="initial">
                    INITIAL
                  </span>
                </div>
                <span className="lfc-ago">5 days ago</span>
              </div>
              <div className="lfc-stat-row">
                <div className="lfc-stat-cell">
                  <span className="lfc-stat-k">SHOULDERS</span>
                  <span className="lfc-stat-v">118.5 cm</span>
                </div>
                <div className="lfc-stat-cell">
                  <span className="lfc-stat-k">CHEST</span>
                  <span className="lfc-stat-v">101.0 cm</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {fabId === 1 && (
          <div className="lfc-fab-1">
            <Plus size={13} strokeWidth={2.5} />
            <span>New Log</span>
          </div>
        )}

        {fabId === 2 && (
          <div className="lfc-fab-2">
            <Plus size={18} strokeWidth={2.5} />
          </div>
        )}

        {fabId === 3 && (
          <>
            <div className="lfc-fab-3-fade" />
            <div className="lfc-fab-3">
              <Plus size={13} strokeWidth={2.5} />
              <span>Add New Log</span>
            </div>
          </>
        )}

        {fabId === 4 && (
          <div className="lfc-fab-4">
            <span className="lfc-fab-4-main">
              <Plus size={12} strokeWidth={2.5} />
              <span>Log</span>
            </span>
            <span className="lfc-fab-4-cam">
              <Camera size={12} strokeWidth={2} />
            </span>
          </div>
        )}

        {fabId === 5 && (
          <div className="lfc-fab-5">
            <span className="lfc-fab-5-plus">
              <Plus size={11} strokeWidth={2.75} />
            </span>
            <span>New Log</span>
          </div>
        )}
      </div>

      <div className="lfc-dock">
        <div className="lfc-dock-item">
          <User size={11} strokeWidth={1.75} />
          <span>BODY</span>
        </div>
        <div className="lfc-dock-item">
          <BarChart3 size={11} strokeWidth={1.75} />
          <span>METRICS</span>
        </div>
        <div className="lfc-dock-item">
          <Camera size={11} strokeWidth={1.75} />
          <span>PHOTOS</span>
        </div>
        <div className="lfc-dock-item" data-active>
          <Clock size={11} strokeWidth={1.75} />
          <span>LOGS</span>
        </div>
      </div>
    </div>
  )
}

export default function LogsFloatingCtaOptions() {
  return (
    <Stage width={1320} height={740} theme="dark" initial={{}} className="lfc-stage">
      {() => (
        <Window title="muscle-size // LOGS Screen · 5 Floating CTA Explorations" className="lfc-win">
          <div className="lfc-shell">
            <div className="lfc-top">
              <div className="lfc-title">LOGS SCREEN // FLOATING &ldquo;NEW LOG&rdquo; CTA OPTIONS</div>
              <div className="lfc-subtitle">TIMELINE RAIL · ABOVE 4-TAB DOCK · THUMB-ZONE ERGONOMICS</div>
            </div>

            <div className="lfc-grid">
              {OPTIONS.map((opt) => (
                <div key={opt.id} className="lfc-col">
                  <div className="lfc-col-head">
                    <div className="lfc-col-kicker">{opt.kicker}</div>
                    <div className="lfc-col-name">{opt.name}</div>
                    <div className="lfc-col-desc">{opt.desc}</div>
                  </div>

                  <PhoneChrome fabId={opt.id} />
                </div>
              ))}
            </div>

            <div className="lfc-foot">
              <span>
                PLACEMENT: <strong>bottom-[calc(80px+env(safe-area-inset-bottom))]</strong> above mobile dock
              </span>
              <span>
                ACTION: opens <strong>MeasurementForm</strong> overlay (`editingSnapshotId = null`)
              </span>
            </div>
          </div>
        </Window>
      )}
    </Stage>
  )
}
