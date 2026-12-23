import { Info } from 'lucide-react'
import { Stage, Text, Window } from '../../kit'
import './prof-1.css'

// Profile Option 1: BentoWidget chamber with standalone cm/in unit toggle + 4 rows with ⓘ triggers.

const FIELDS = [
  { key: 'Height', val: '178.0', range: '130–230 cm', opt: false },
  { key: 'Wrist', val: '17.5', range: '12–26 cm', opt: false },
  { key: 'Ankle', val: '22.5', range: '16–35 cm', opt: false },
  { key: 'Knee', val: '38.0', range: '28–55 cm', opt: true },
]

export default function Phase2Prof1() {
  return (
    <Stage width={760} height={460} theme="dark" initial={{}} className="p2p1">
      {() => (
        <Window title="Profile 1 // BentoWidget + Inline Unit Toggle + ⓘ Triggers" className="p2p1-win">
          <div className="p2p1-body">
            <div className="p2p1-top">
              <div>
                <Text className="p2p1-kicker">PROFILE // SKELETAL CALIBRATION</Text>
                <div className="p2p1-title">BONE-FRAME PROFILE</div>
              </div>
              <div className="p2p1-unit-toggle">
                <span className="p2p1-unit" data-active>CM</span>
                <span className="p2p1-unit">IN</span>
              </div>
            </div>

            <div className="p2p1-chamber">
              <div className="p2p1-chamber-head">
                <Text className="p2p1-kicker">CHAMBER 01 // STRUCTURAL BONE ANCHORS</Text>
                <Text className="p2p1-kicker">UNIT: CM</Text>
              </div>
              <div className="p2p1-rows">
                {FIELDS.map((f) => (
                  <div key={f.key} className="p2p1-row">
                    <div className="p2p1-meta">
                      <div className="p2p1-name-row">
                        <Text className="p2p1-name">{f.key}</Text>
                        {f.opt && <span className="p2p1-opt">OPTIONAL</span>}
                        <span className="p2p1-info"><Info size={13} /></span>
                      </div>
                      <Text className="p2p1-range">{`Range: ${f.range}`}</Text>
                    </div>
                    <div className="p2p1-stepper">
                      <span className="p2p1-step">−0.5</span>
                      <span className="p2p1-input">{f.val} <span>cm</span></span>
                      <span className="p2p1-step">+0.5</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="p2p1-foot">
                <span className="p2p1-save">Save Bone-Frame Profile</span>
              </div>
            </div>
          </div>
        </Window>
      )}
    </Stage>
  )
}
