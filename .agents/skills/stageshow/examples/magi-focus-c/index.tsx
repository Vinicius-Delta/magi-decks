import { Phone, Stage } from '../../kit'
import { MagiScreen } from '../magi-focus-a/screen'
import './magi-focus-c.css'

// Option C: sketch to final. A line drawing of the screen beside the shipped
// Focus Lens screen, same layout, both bleeding off the bottom. Still.
export default function MagiFocusC() {
  return (
    <Stage width={720} height={600} className="mfc">
      {() => (
        <>
          <Phone width={290} frame="outline" status={false} island={false} className="mfc-sketch">
            <MagiScreen mode="sketch" />
          </Phone>
          <Phone width={340} frame="android" className="mfc-final">
            <MagiScreen mode="final" />
          </Phone>
        </>
      )}
    </Stage>
  )
}
