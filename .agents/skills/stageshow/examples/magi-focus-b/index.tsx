import { Phone, Stage } from '../../kit'
import { MagiScreen } from '../magi-focus-a/screen'
import './magi-focus-b.css'

// Option B: the reveal as two phones. Facedown card behind, the revealed
// Next Focus in front, both bleeding off the bottom. Still.
export default function MagiFocusB() {
  return (
    <Stage width={720} height={600} className="mfb">
      {() => (
        <>
          <Phone width={270} frame="android" className="mfb-back">
            <MagiScreen mode="prereveal" />
          </Phone>
          <Phone width={340} frame="android" className="mfb-front">
            <MagiScreen mode="final" />
          </Phone>
        </>
      )}
    </Stage>
  )
}

