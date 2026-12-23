import { Info } from 'lucide-react'
import { Stage, Text, Window } from '../../kit'
import './prof-3.css'

// Profile Option 3: 2-Column Bone-Frame Spec Chamber — Anchors on Left + Live Landmark SVG Preview on Right.

const FIELDS = [
  { key: 'Height', val: '178.0', range: '130–230 cm', selected: false },
  { key: 'Wrist', val: '17.5', range: '12–26 cm', selected: true },
  { key: 'Ankle', val: '22.5', range: '16–35 cm', selected: false },
  { key: 'Knee (Opt)', val: '38.0', range: '28–55 cm', selected: false },
]

function WristLandmarkSvg() {
  return (
    <svg viewBox="0 0 120 120" className="p2p3-svg" aria-hidden="true">
      {/* Forearm & hand silhouette */}
      <path d="M40 16 L46 66 L36 86 L44 104 L68 106 L74 84 L70 66 L76 16" fill="none" stroke="rgba(202,202,199,0.4)" strokeWidth="2" strokeLinejoin="round" />
      {/* Styloid landmark bone marker */}
      <circle cx="46" cy="62" r="3" fill="#CACAC7" />
      <circle cx="70" cy="62" r="3" fill="#CACAC7" />
      {/* Tape band distal to styloid */}
      <rect x="42" y="67" width="32" height="5" rx="2" fill="#FFFFFF" />
      <line x1="22" y1="69.5" x2="40" y2="69.5" stroke="#CACAC7" strokeWidth="1" strokeDasharray="2 2" />
    </svg>
  )
}

export default function Phase2Prof3() {
  return (
    <Stage width={760} height={460} theme="dark" initial={{}} className="p2p3">
      {() => (
        <Window title="Profile 3 // Bone Anchors + Docked Landmark Preview" className="p2p3-win">
          <div className="p2p3-body">
            <div className="p2p3-left">
              <div className="p2p3-chamber-head">
                <Text className="p2p3-kicker">CHAMBER 01 // BONE-FRAME ANCHORS</Text>
                <Text className="p2p3-kicker">CM</Text>
              </div>
              <div className="p2p3-rows">
                {FIELDS.map((f) => (
                  <div key={f.key} className="p2p3-row" data-selected={f.selected || undefined}>
                    <div className="p2p3-meta">
                      <div className="p2p3-name-row">
                        <Text className="p2p3-name">{f.key}</Text>
                        <span className="p2p3-info"><Info size={13} /></span>
                      </div>
                      <Text className="p2p3-range">{f.range}</Text>
                    </div>
                    <div className="p2p3-stepper">
                      <span className="p2p3-step">−0.5</span>
                      <span className="p2p3-input">{f.val}</span>
                      <span className="p2p3-step">+0.5</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="p2p3-foot">
                <span className="p2p3-save">Save Bone-Frame Profile</span>
              </div>
            </div>

            <div className="p2p3-right">
              <div className="p2p3-chamber-head">
                <Text className="p2p3-kicker">LANDMARK // WRIST</Text>
                <span className="p2p3-tag">BONE</span>
              </div>
              <div className="p2p3-svg-well">
                <WristLandmarkSvg />
              </div>
              <div className="p2p3-cue-box">
                <div className="p2p3-kicker">PROTOCOL // RELAXED, PALM OPEN</div>
                <div className="p2p3-cue">
                  Wrap tape at narrowest point just distal to the styloid process (between wrist bone and hand).
                </div>
              </div>
            </div>
          </div>
        </Window>
      )}
    </Stage>
  )
}
