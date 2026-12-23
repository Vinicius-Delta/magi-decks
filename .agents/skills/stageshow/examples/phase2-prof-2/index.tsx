import { Info } from 'lucide-react'
import { Stage, Text, Window } from '../../kit'
import './prof-2.css'

// Profile Option 2: Streamlined BentoWidget chamber (no duplicate unit toggle; uses AppShell unit)
// with a clean Frame Calibration status badge and 4 anchor wells.

const FIELDS = [
  { key: 'Height', val: '178.0', range: '130–230 cm', opt: false },
  { key: 'Wrist', val: '17.5', range: '12–26 cm', opt: false },
  { key: 'Ankle', val: '22.5', range: '16–35 cm', opt: false },
  { key: 'Knee', val: '38.0', range: '28–55 cm', opt: true },
]

export default function Phase2Prof2() {
  return (
    <Stage width={760} height={460} theme="dark" initial={{}} className="p2p2">
      {() => (
        <Window title="Profile 2 // Streamlined Anchors (AppShell Unit Only)" className="p2p2-win">
          <div className="p2p2-body">
            <div className="p2p2-chamber">
              <div className="p2p2-chamber-head">
                <div>
                  <Text className="p2p2-kicker">CHAMBER 01 // STRUCTURAL BONE ANCHORS</Text>
                  <div className="p2p2-title">BONE-FRAME PROFILE</div>
                </div>
                <span className="p2p2-status">CALIBRATED</span>
              </div>

              <div className="p2p2-grid">
                {FIELDS.map((f) => (
                  <div key={f.key} className="p2p2-well">
                    <div className="p2p2-well-head">
                      <div>
                        <div className="p2p2-name-row">
                          <Text className="p2p2-name">{f.key}</Text>
                          {f.opt && <span className="p2p2-opt">OPT</span>}
                        </div>
                        <Text className="p2p2-range">{f.range}</Text>
                      </div>
                      <span className="p2p2-info"><Info size={14} /></span>
                    </div>

                    <div className="p2p2-stepper">
                      <span className="p2p2-step">−0.5</span>
                      <span className="p2p2-input">{f.val} <span>cm</span></span>
                      <span className="p2p2-step">+0.5</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p2p2-foot">
                <Text className="p2p2-note">Anchors Casey Butt, Steve Reeves, McCallum & Adonis 1.618</Text>
                <span className="p2p2-save">Save Bone-Frame</span>
              </div>
            </div>
          </div>
        </Window>
      )}
    </Stage>
  )
}

