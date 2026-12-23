import { Camera, ChevronDown, ChevronRight, BarChart3, Clock, User } from 'lucide-react'
import { Stage, Window } from '../../kit'
import './logs-contrast.css'

interface LogEntryData {
  date: string
  badge?: 'current' | 'initial'
  ago: string
  chips: Array<{ label: string; value: string }>
  comment?: string
  poses?: string
}

const ENTRIES: LogEntryData[] = [
  {
    date: 'NOV 22',
    badge: 'current',
    ago: '2 days ago',
    chips: [
      { label: 'Weight', value: '77.5 kg' },
      { label: 'Bodyfat', value: '16.5%' },
    ],
    poses: '0/6 Poses',
  },
  {
    date: 'NOV 21',
    ago: '3 days ago',
    chips: [{ label: 'Thighs', value: '58.5 cm' }],
    comment: '280-char comments and 60ch cues wrap cleanly inside borders without pushing steppers off-screen.',
  },
  {
    date: 'NOV 19',
    badge: 'initial',
    ago: '5 days ago',
    chips: [
      { label: 'Shoulders', value: '118.5 cm' },
      { label: 'Chest', value: '101.0 cm' },
      { label: 'Waist', value: '79.5 cm' },
    ],
    poses: '0/6 Poses',
  },
]

const OPTIONS = [
  {
    id: 1,
    cls: 'lco-opt-1',
    kicker: 'OPTION 1 // STRICT TOKENS',
    name: 'Spec-Grid Crisp',
    desc: 'Stays on #000000; fixes 0.28–0.55 borders, inverted Current badge & label/value split.',
  },
  {
    id: 2,
    cls: 'lco-opt-2',
    kicker: 'OPTION 2 // RECOMMENDED',
    name: 'Elevated Charcoal',
    desc: '3-step dark ladder (#000 → #131312 → #1F1F1D), #FF6B1A Current spine & tactile buttons.',
  },
  {
    id: 3,
    cls: 'lco-opt-3',
    kicker: 'OPTION 3 // EDITORIAL',
    name: 'Timeline Rail',
    desc: 'Left chronology spine, stacked stat cells, left-ruled comment quote & full-width pose bar.',
  },
  {
    id: 4,
    cls: 'lco-opt-4',
    kicker: 'OPTION 4 // NATIVE BENTO',
    name: 'Spec-Grid Chambers',
    desc: 'Matches METRICS BentoWidget header strips, orange Current frame & footer action strip.',
  },
  {
    id: 5,
    cls: 'lco-opt-5',
    kicker: 'OPTION 5 // BRIGHT LIGHT',
    name: 'High-Contrast Gym',
    desc: 'Lighter slate cards (#181817 / #262624), display dates & high-glare gym legibility.',
  },
] as const

function PhoneHeader() {
  return (
    <div className="lco-appbar">
      <div className="lco-appbar-title">LOGS</div>
      <div className="lco-appbar-actions">
        <span className="lco-plus">+</span>
        <span className="lco-model-pill">Adonis 1.618</span>
      </div>
    </div>
  )
}

function PhoneDock() {
  return (
    <div className="lco-dock">
      <div className="lco-dock-item">
        <User size={11} strokeWidth={1.75} />
        <span>BODY</span>
      </div>
      <div className="lco-dock-item">
        <BarChart3 size={11} strokeWidth={1.75} />
        <span>METRICS</span>
      </div>
      <div className="lco-dock-item">
        <Camera size={11} strokeWidth={1.75} />
        <span>PHOTOS</span>
      </div>
      <div className="lco-dock-item" data-active>
        <Clock size={11} strokeWidth={1.75} />
        <span>LOGS</span>
      </div>
    </div>
  )
}

function StandardEntry({ entry }: { entry: LogEntryData }) {
  return (
    <div className="lco-entry" data-current={entry.badge === 'current' || undefined}>
      <div className="lco-entry-head">
        <div className="lco-entry-left">
          <span className="lco-date">{entry.date}</span>
          {entry.badge && (
            <span className="lco-badge" data-kind={entry.badge}>
              {entry.badge}
            </span>
          )}
        </div>
        <div className="lco-entry-right">
          <span className="lco-ago">{entry.ago}</span>
          <ChevronDown size={11} className="lco-chev" />
        </div>
      </div>

      <div className="lco-chips">
        {entry.chips.map((c) => (
          <span key={c.label} className="lco-chip">
            <span className="lco-chip-lbl">{c.label}:</span>
            <span className="lco-chip-val">{c.value}</span>
          </span>
        ))}
      </div>

      {entry.comment && <div className="lco-comment">Comment: {entry.comment}</div>}

      {entry.poses && (
        <div className="lco-pose-btn">
          <Camera size={11} strokeWidth={1.8} />
          <span>{entry.poses}</span>
          <ChevronRight size={11} strokeWidth={2} />
        </div>
      )}
    </div>
  )
}

function TimelineEntry({ entry }: { entry: LogEntryData }) {
  return (
    <div className="lco-entry" data-current={entry.badge === 'current' || undefined}>
      <span className="lco-dot" />
      <div className="lco-entry-head">
        <div className="lco-entry-left">
          <span className="lco-date">{entry.date}</span>
          {entry.badge && (
            <span className="lco-badge" data-kind={entry.badge}>
              {entry.badge}
            </span>
          )}
        </div>
        <div className="lco-entry-right">
          <span className="lco-ago">{entry.ago}</span>
          <ChevronDown size={11} className="lco-chev" />
        </div>
      </div>

      <div className="lco-stat-row">
        {entry.chips.map((c) => (
          <div key={c.label} className="lco-stat-cell">
            <span className="lco-stat-k">{c.label}</span>
            <span className="lco-stat-v">{c.value}</span>
          </div>
        ))}
      </div>

      {entry.comment && <div className="lco-comment">{entry.comment}</div>}

      {entry.poses && (
        <div className="lco-pose-btn">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Camera size={11} strokeWidth={1.8} />
            {entry.poses}
          </span>
          <ChevronRight size={11} strokeWidth={2} />
        </div>
      )}
    </div>
  )
}

function ChamberEntry({ entry }: { entry: LogEntryData }) {
  return (
    <div className="lco-entry" data-current={entry.badge === 'current' || undefined}>
      <div className="lco-chamber-head">
        <div className="lco-entry-left">
          <span className="lco-date">{entry.date}</span>
          {entry.badge && (
            <span className="lco-badge" data-kind={entry.badge}>
              {entry.badge}
            </span>
          )}
        </div>
        <div className="lco-entry-right">
          <span className="lco-ago">{entry.ago}</span>
          <ChevronDown size={11} className="lco-chev" />
        </div>
      </div>

      <div className="lco-chamber-body">
        <div className="lco-chips">
          {entry.chips.map((c) => (
            <span key={c.label} className="lco-chip">
              <span className="lco-chip-lbl">{c.label}:</span>
              <span className="lco-chip-val">{c.value}</span>
            </span>
          ))}
        </div>
        {entry.comment && <div className="lco-comment">Comment: {entry.comment}</div>}
      </div>

      {entry.poses && (
        <div className="lco-chamber-foot">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Camera size={11} strokeWidth={1.8} />
            {entry.poses}
          </span>
          <ChevronRight size={11} strokeWidth={2} />
        </div>
      )}
    </div>
  )
}

export default function LogsContrastOptions() {
  return (
    <Stage width={1320} height={770} theme="dark" initial={{}} className="lco-stage">
      {() => (
        <Window title="muscle-size // LOGS Screen · 5 Contrast & Hierarchy Options" className="lco-win">
          <div className="lco-shell">
            <div className="lco-top">
              <div className="lco-title">LOGS SCREEN // 5 CONTRAST &amp; HIERARCHY DIRECTIONS</div>
              <div className="lco-subtitle">MOBILE VIEWPORT COMPARISON · SURFACE LADDER · AFFORDANCE · TYPE SPLIT</div>
            </div>

            <div className="lco-grid">
              {OPTIONS.map((opt) => (
                <div key={opt.id} className="lco-col">
                  <div className="lco-col-head">
                    <div className="lco-col-kicker">{opt.kicker}</div>
                    <div className="lco-col-name">{opt.name}</div>
                    <div className="lco-col-desc">{opt.desc}</div>
                  </div>

                  <div className={`lco-phone ${opt.cls}`}>
                    <PhoneHeader />
                    <div className="lco-feed">
                      <div className="lco-month">
                        <div className="lco-month-name">NOVEMBER</div>
                        <div className="lco-month-count">3 LOGS</div>
                      </div>

                      {opt.id === 3 ? (
                        <div className="lco-timeline">
                          {ENTRIES.map((e) => (
                            <TimelineEntry key={e.date} entry={e} />
                          ))}
                        </div>
                      ) : opt.id === 4 ? (
                        ENTRIES.map((e) => <ChamberEntry key={e.date} entry={e} />)
                      ) : (
                        ENTRIES.map((e) => <StandardEntry key={e.date} entry={e} />)
                      )}
                    </div>
                    <PhoneDock />
                  </div>
                </div>
              ))}
            </div>

            <div className="lco-foot">
              <span>
                CURRENT ISSUE: <strong>#0D0D0C on #000000 (1.08:1)</strong> + 0.16 borders + inverted CTA contrast
              </span>
              <span>
                ALL 5 OPTIONS FIX: <strong>surface separation</strong> · <strong>label/value split</strong> ·{' '}
                <strong>tap affordance</strong>
              </span>
            </div>
          </div>
        </Window>
      )}
    </Stage>
  )
}
