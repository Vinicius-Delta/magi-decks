import { BarChart3, Camera, ChevronRight, Clock, User } from 'lucide-react'
import { Stage, Window } from '../../kit'
import './metrics-contrast.css'

interface SiteMetricRow {
  rank: string
  name: string
  actual: string
  ideal: string
  gap: string
  pct: number
  alert: boolean
  priority?: boolean
  asym?: string
  selected?: boolean
}

const SITES: SiteMetricRow[] = [
  {
    rank: '#1',
    name: 'Upper Arm',
    actual: '35.8',
    ideal: '40.9 cm',
    gap: '-5.1 cm',
    pct: 87.5,
    alert: true,
    priority: true,
    asym: 'Δ 3.3%',
    selected: true,
  },
  {
    rank: '#2',
    name: 'Shoulders',
    actual: '112.4',
    ideal: '122.3 cm',
    gap: '-9.9 cm',
    pct: 91.9,
    alert: true,
    priority: true,
  },
  {
    rank: '#3',
    name: 'Chest',
    actual: '94.0',
    ideal: '106.2 cm',
    gap: '-12.2 cm',
    pct: 88.5,
    alert: true,
  },
  {
    rank: '#4',
    name: 'Thighs',
    actual: '52.5',
    ideal: '61.1 cm',
    gap: '-8.6 cm',
    pct: 85.9,
    alert: true,
  },
  {
    rank: '#5',
    name: 'Waist',
    actual: '79.5',
    ideal: '77.0 cm',
    gap: '+2.5 cm',
    pct: 100,
    alert: true,
  },
  {
    rank: '#6',
    name: 'Calves',
    actual: '40.4',
    ideal: '40.6 cm',
    gap: 'ON TARGET',
    pct: 99.5,
    alert: false,
  },
]

const OPTIONS = [
  {
    id: 1,
    cls: 'mco-opt-1',
    kicker: 'OPTION 1 // RECOMMENDED',
    name: 'Unified Charcoal',
    desc: 'Matches LOGS #111110 ladder; visible #282825 tracks, tactile comp tiles & active stripe.',
  },
  {
    id: 2,
    cls: 'mco-opt-2',
    kicker: 'OPTION 2 // SPEC-GRID',
    name: 'Hatched Telemetry',
    desc: 'Uses --pattern-hatch for missing-volume tracks, 100% end-tick & recessed KPI cells.',
  },
  {
    id: 3,
    cls: 'mco-opt-3',
    kicker: 'OPTION 3 // LOGS PARITY',
    name: 'Card-per-Site Stack',
    desc: 'Individual #111110 site cards with tinted gap pills — mirrors LOGS Option 3 rhythm.',
  },
  {
    id: 4,
    cls: 'mco-opt-4',
    kicker: 'OPTION 4 // FOCUS RANKED',
    name: 'Signal Priority',
    desc: 'Reserves #FF6B1A for #1–#2 priorities; secondary lags stay calm monochrome.',
  },
  {
    id: 5,
    cls: 'mco-opt-5',
    kicker: 'OPTION 5 // BRIGHT LIGHT',
    name: 'High-Contrast Gym',
    desc: 'Lighter slate cards (#181817 / #353531 tracks), display site names & inverted pills.',
  },
] as const

function PhoneHeader() {
  return (
    <div className="mco-appbar">
      <div className="mco-appbar-title">METRICS</div>
      <div className="mco-appbar-actions">
        <span className="mco-plus">+</span>
        <span className="mco-model-pill">Casey Butt</span>
      </div>
    </div>
  )
}

function PhoneDock() {
  return (
    <div className="mco-dock">
      <div className="mco-dock-item">
        <User size={11} strokeWidth={1.75} />
        <span>BODY</span>
      </div>
      <div className="mco-dock-item" data-active>
        <BarChart3 size={11} strokeWidth={1.75} />
        <span>METRICS</span>
      </div>
      <div className="mco-dock-item">
        <Camera size={11} strokeWidth={1.75} />
        <span>PHOTOS</span>
      </div>
      <div className="mco-dock-item">
        <Clock size={11} strokeWidth={1.75} />
        <span>LOGS</span>
      </div>
    </div>
  )
}

function CompStrip() {
  return (
    <div className="mco-comp-grid">
      <div className="mco-comp-btn">
        <div className="mco-comp-stack">
          <span className="mco-kicker">WEIGHT</span>
          <span className="mco-comp-val">77.5 kg</span>
        </div>
        <ChevronRight size={12} strokeWidth={2} className="mco-chev" />
      </div>
      <div className="mco-comp-btn">
        <div className="mco-comp-stack">
          <span className="mco-kicker">BODYFAT</span>
          <span className="mco-comp-val">16.5%</span>
        </div>
        <ChevronRight size={12} strokeWidth={2} className="mco-chev" />
      </div>
    </div>
  )
}

function FilterRow() {
  return (
    <div className="mco-tabs-bar">
      <div className="mco-tabs">
        <span className="mco-tab" data-active>
          All (9)
        </span>
        <span className="mco-tab">Gain (5)</span>
        <span className="mco-tab">Cut (1)</span>
      </div>
      <span className="mco-count">9 sites</span>
    </div>
  )
}

function StandardHero({ showHarmonyTrack = false }: { showHarmonyTrack?: boolean }) {
  return (
    <div className="mco-hero">
      <span className="mco-kicker">OVERALL HARMONY</span>
      <div className="mco-hero-row">
        <div className="mco-hero-big">91.4%</div>
        <div className="mco-hero-sub-group">
          <div className="mco-hero-sub">
            <span className="mco-kicker">ADONIS</span>
            <span className="mco-hero-sub-val">1.54</span>
          </div>
          <div className="mco-hero-sub">
            <span className="mco-kicker">SYMMETRY</span>
            <span className="mco-hero-sub-val" data-alert>
              94.2%
            </span>
          </div>
        </div>
      </div>
      {showHarmonyTrack && (
        <div className="mco-harmony-track">
          <div className="mco-harmony-fill" />
        </div>
      )}
    </div>
  )
}

function TelemetryHero() {
  return (
    <div className="mco-hero">
      <div className="mco-hero-row">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <span className="mco-kicker">OVERALL HARMONY</span>
          <div className="mco-hero-big">91.4%</div>
        </div>
        <span className="mco-asym-tag">2 ASYM &gt;1.5%</span>
      </div>
      <div className="mco-hero-cells">
        <div className="mco-hero-cell">
          <span className="mco-kicker">ADONIS</span>
          <span className="mco-comp-val">1.54</span>
        </div>
        <div className="mco-hero-cell">
          <span className="mco-kicker">SYMMETRY</span>
          <span className="mco-comp-val" style={{ color: '#ff7a33' }}>
            94.2%
          </span>
        </div>
      </div>
    </div>
  )
}

export default function MetricsContrastOptions() {
  return (
    <Stage width={1320} height={780} theme="dark" initial={{}} className="mco-stage">
      {() => (
        <Window title="muscle-size // METRICS Screen · 5 Contrast & Hierarchy Options" className="mco-win">
          <div className="mco-shell">
            <div className="mco-top">
              <div className="mco-title">METRICS SCREEN // 5 CONTRAST &amp; HIERARCHY DIRECTIONS</div>
              <div className="mco-subtitle">VISIBLE TRACKS · ZONE SEPARATION · ACTIVE STATE · LOGS PARITY</div>
            </div>

            <div className="mco-grid">
              {OPTIONS.map((opt) => (
                <div key={opt.id} className="mco-col">
                  <div className="mco-col-head">
                    <div className="mco-col-kicker">{opt.kicker}</div>
                    <div className="mco-col-name">{opt.name}</div>
                    <div className="mco-col-desc">{opt.desc}</div>
                  </div>

                  <div className={`mco-phone ${opt.cls}`}>
                    <PhoneHeader />
                    <div className="mco-body">
                      {opt.id === 2 ? (
                        <TelemetryHero />
                      ) : (
                        <StandardHero showHarmonyTrack={opt.id === 4} />
                      )}

                      <CompStrip />
                      <FilterRow />

                      {opt.id === 3 ? (
                        <div className="mco-cards">
                          {SITES.slice(0, 5).map((row) => (
                            <div
                              key={row.name}
                              className="mco-card"
                              data-selected={row.selected || undefined}
                            >
                              <div className="mco-site-top">
                                <div className="mco-site-left">
                                  <span className="mco-site-name">{row.name}</span>
                                  {row.asym && <span className="mco-asym-tag">{row.asym}</span>}
                                </div>
                                <span
                                  className="mco-gap-pill"
                                  data-alert={row.alert || undefined}
                                  data-ok={!row.alert || undefined}
                                >
                                  {row.gap}
                                </span>
                              </div>
                              <div className="mco-site-sub">
                                <span className="mco-actual">{row.actual}</span>
                                <span className="mco-ideal">/ {row.ideal}</span>
                              </div>
                              <div className="mco-track">
                                <div
                                  className="mco-fill"
                                  data-alert={row.alert || undefined}
                                  style={{ width: `${row.pct}%` }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="mco-list">
                          {SITES.map((row) => {
                            const isOpt4Priority = opt.id === 4 && row.priority
                            const isOpt4Secondary = opt.id === 4 && row.alert && !row.priority
                            const useOrangeBar = opt.id === 4 ? Boolean(row.priority) : row.alert

                            return (
                              <div
                                key={row.name}
                                className="mco-row"
                                data-selected={opt.id !== 4 && row.selected ? true : undefined}
                                data-priority={isOpt4Priority || undefined}
                              >
                                <div className="mco-site-top">
                                  <div className="mco-site-left">
                                    {opt.id === 2 && <span className="mco-rank">{row.rank}</span>}
                                    {isOpt4Priority && (
                                      <span className="mco-priority-badge">{row.rank}</span>
                                    )}
                                    <span className="mco-site-name">{row.name}</span>
                                    {row.asym && <span className="mco-asym-tag">{row.asym}</span>}
                                  </div>
                                  <span
                                    className="mco-gap"
                                    data-alert={
                                      opt.id === 4
                                        ? isOpt4Priority || undefined
                                        : row.alert || undefined
                                    }
                                    data-secondary={isOpt4Secondary || undefined}
                                    data-ok={!row.alert || undefined}
                                  >
                                    {row.gap}
                                  </span>
                                </div>
                                <div className="mco-site-sub">
                                  <span className="mco-actual">{row.actual}</span>
                                  <span className="mco-ideal">/ {row.ideal}</span>
                                </div>
                                <div
                                  className="mco-track"
                                  data-alert={opt.id === 2 && row.alert ? true : undefined}
                                >
                                  <div
                                    className="mco-fill"
                                    data-alert={useOrangeBar || undefined}
                                    data-secondary={isOpt4Secondary || undefined}
                                    style={{ width: `${row.pct}%` }}
                                  />
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      )}
                    </div>
                    <PhoneDock />
                  </div>
                </div>
              ))}
            </div>

            <div className="mco-foot">
              <span>
                CURRENT ISSUES: <strong>#0D0D0C tracks (1.08:1)</strong> ·{' '}
                <strong>#050505 selection (1.02:1)</strong> · <strong>flat 0.16 dividers</strong>
              </span>
              <span>
                ALL 5 OPTIONS FIX: <strong>visible gap tracks</strong> ·{' '}
                <strong>tappable comp tiles</strong> · <strong>clear active state</strong>
              </span>
            </div>
          </div>
        </Window>
      )}
    </Stage>
  )
}
