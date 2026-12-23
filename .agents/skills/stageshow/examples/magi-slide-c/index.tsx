import { Phone, Stage } from '../../kit'
import { MagiScreen } from '../magi-focus-a/screen'
import './magi-slide-c.css'

// Slide 2, layout C: headline top-left, two phones (reveal and final) bottom, callouts to the right.
export default function MagiSlideC() {
  return (
    <Stage width={1280} height={720} className="SL slc">
      {() => (
        <>
          <div className="sl-copy slc-head"><div className="sl-eyebrow">Role and collaboration</div><h2 className="sl-title">I set the rules.<br />AI did the legwork.</h2><div className="sl-note">No AI inside the product.</div></div>
          <Phone width={290} frame="android" className="slc-b"><MagiScreen mode="prereveal" /></Phone>
          <Phone width={370} frame="android" className="slc-f"><MagiScreen mode="final" /></Phone>
          <div className="sl-copy slc-callouts"><div className="sl-callouts"><div className="sl-callout"><span className="sl-label">I owned</span><p>The brief, the scope and every card.</p></div><div className="sl-callout"><span className="sl-label">AI helped</span><p>Build, screenshots and UX critique, with Cursor, Codex and Impeccable.</p></div></div></div>
        </>
      )}
    </Stage>
  )
}

