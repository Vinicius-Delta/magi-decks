import { Phone, Stage } from '../../kit'
import { MagiScreen } from '../magi-focus-a/screen'
import './magi-focus-a.css'

// Option A: one phone, pinned top, bleeding off the bottom. Focus Lens with
// the Next Focus revealed. Still.
export default function MagiFocusA() {
  return (
    <Stage width={480} height={600} className="mfa">
      {() => (
        <Phone width={340} frame="android" className="mfa-phone">
          <MagiScreen mode="final" />
        </Phone>
      )}
    </Stage>
  )
}
