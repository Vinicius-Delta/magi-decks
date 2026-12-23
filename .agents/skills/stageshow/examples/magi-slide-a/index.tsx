import { Phone, Stage } from '../../kit'
import { MagiScreen } from '../magi-focus-a/screen'
import './magi-slide-a.css'

function Copy({ className }: { className?: string }) {
  return (
    <div className={className}>
      <div className="sl-eyebrow">Role and collaboration</div>
      <h2 className="sl-title">I set the rules. AI did the legwork.</h2>
      <div className="sl-callouts">
        <div className="sl-callout">
          <span className="sl-label">I owned</span>
          <p>The brief, the scope and every card.</p>
        </div>
        <div className="sl-callout">
          <span className="sl-label">AI helped</span>
          <p>Build, screenshots and UX critique, with Cursor, Codex and Impeccable.</p>
        </div>
      </div>
      <div className="sl-note">No AI inside the product.</div>
    </div>
  )
}
// Slide 2, layout A: visual left (about 60%), copy right.
export default function MagiSlideA() {
  return (
    <Stage width={1280} height={720} className="SL sla">
      {() => (
        <>
          <Phone width={300} frame="outline" status={false} island={false} className="sla-s"><MagiScreen mode="sketch" /></Phone>
          <Phone width={380} frame="android" className="sla-f"><MagiScreen mode="final" /></Phone>
          <Copy className="sl-copy sla-copy" />
        </>
      )}
    </Stage>
  )
}

