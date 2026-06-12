const SPOKE_ROTATIONS = [0, 22.5, 45, 67.5, 90, 112.5, 135, 157.5] as const;

export function FacedownCardArtwork() {
  return (
    <div aria-hidden="true" className="facedown-artwork">
      {SPOKE_ROTATIONS.map((rotation) => (
        <span
          key={rotation}
          className="facedown-artwork__spoke"
          style={{ transform: `rotate(${rotation}deg)` }}
        />
      ))}
      <span className="facedown-artwork__ring" />
      <div className="facedown-seal">
        <div className="facedown-seal__outer">
          <div className="facedown-seal__inner">
            <span className="facedown-seal__glyph facedown-seal__glyph--1" />
            <span className="facedown-seal__glyph facedown-seal__glyph--2" />
            <span className="facedown-seal__glyph facedown-seal__glyph--3" />
          </div>
        </div>
      </div>
    </div>
  );
}
