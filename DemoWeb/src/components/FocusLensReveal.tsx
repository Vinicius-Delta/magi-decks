'use client';

import { type ReactNode, useState } from 'react';
import { FacedownCardArtwork } from '@/components/FacedownCardArtwork';
import { PaperStack } from '@/components/PaperStack';
import { cx } from '@/lib/designSystem';

type FocusLensRevealProps = {
  isFlipping: boolean;
  isReducedMotion: boolean;
  isRevealed: boolean;
  kicker: string;
  onReveal: () => void;
  revealedActions: ReactNode;
  revealedCopy: ReactNode;
  tapHint: string;
};

export function FocusLensReveal({
  isFlipping,
  isReducedMotion,
  isRevealed,
  kicker,
  onReveal,
  revealedActions,
  revealedCopy,
  tapHint,
}: FocusLensRevealProps) {
  const [tilt, setTilt] = useState({ x: 0, y: 0, glintX: 50, glintY: 50, active: false });

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (isReducedMotion || isRevealed || isFlipping) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const normX = x / rect.width - 0.5;
    const normY = y / rect.height - 0.5;
    const maxTilt = 12; // restraint angle

    setTilt({
      x: -normY * maxTilt,
      y: normX * maxTilt,
      glintX: (x / rect.width) * 100,
      glintY: (y / rect.height) * 100,
      active: true,
    });
  };

  const handlePointerLeave = () => {
    setTilt({ x: 0, y: 0, glintX: 50, glintY: 50, active: false });
  };

  const showFlatRevealed = isReducedMotion && isRevealed;
  const showFlippedState = !isReducedMotion && (isFlipping || isRevealed);
  const hideRitualChrome = isRevealed || isFlipping;

  const tiltStyle = !isReducedMotion && !isRevealed && !isFlipping
    ? {
        transform: `perspective(800px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale(1.025)`,
        boxShadow: `${-tilt.y * 1.5}px ${tilt.x * 1.5}px 32px rgba(42, 35, 30, 0.22)`,
        transition: tilt.active ? 'none' : 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 260ms cubic-bezier(0.22, 1, 0.36, 1)',
      }
    : undefined;

  return (
    <div
      className={cx(
        'focus-lens-screen',
        isReducedMotion && 'focus-lens-screen--reduced-motion',
        isFlipping && 'focus-lens-screen--flipping',
        isRevealed && 'focus-lens-screen--revealed'
      )}
    >
      <div className="facedown-stage">
        <div
          className={cx('ritual-stamp', hideRitualChrome && 'ritual-stamp--hidden')}
          aria-hidden={hideRitualChrome}
        >
          <span className="ritual-stamp__rule" aria-hidden="true" />
          <p className="ritual-stamp__text">{kicker}</p>
          <span className="ritual-stamp__rule" aria-hidden="true" />
        </div>

        <div className="facedown-card-motion-shell">
          <div
            aria-hidden="true"
            className={cx('facedown-aura', hideRitualChrome && 'facedown-aura--hidden')}
          >
            <span className="facedown-aura__glow" />
          </div>

          <div className="focus-lens-card-slot">
            {showFlatRevealed ? (
              <PaperStack className="focus-ritual-stack" tone="focus" variant="ritual-card">
                <div className="facedown-card-face facedown-card-face--revealed">
                  <div className="revealed-card">{revealedCopy}</div>
                </div>
              </PaperStack>
            ) : (
              <div className={cx('focus-flip-shell', showFlippedState && 'is-flipping')}>
                <div className="focus-flip-shell__inner">
                  <div className="focus-flip-shell__face focus-flip-shell__face--front">
                    <PaperStack className="focus-ritual-stack" tone="focus" variant="ritual-card">
                      <button
                        aria-label={tapHint}
                        className="facedown-card-pressable"
                        disabled={isRevealed}
                        onClick={onReveal}
                        onPointerMove={handlePointerMove}
                        onPointerLeave={handlePointerLeave}
                        style={tiltStyle}
                        type="button"
                      >
                        <div className="facedown-card-face" style={{ position: 'relative', overflow: 'hidden' }}>
                          <FacedownCardArtwork />
                          {!isReducedMotion && tilt.active && (
                            <div
                              className="facedown-card-glint"
                              style={{
                                position: 'absolute',
                                inset: 0,
                                zIndex: 5,
                                pointerEvents: 'none',
                                mixBlendMode: 'overlay',
                                borderRadius: 'inherit',
                                background: `radial-gradient(circle at ${tilt.glintX}% ${tilt.glintY}%, rgba(255, 253, 248, 0.45) 0%, transparent 60%)`,
                              }}
                            />
                          )}
                        </div>
                      </button>
                    </PaperStack>
                  </div>
                  <div
                    aria-hidden={!isRevealed}
                    className="focus-flip-shell__face focus-flip-shell__face--back"
                  >
                    <PaperStack className="focus-ritual-stack" tone="focus" variant="ritual-card">
                      <div className="facedown-card-face facedown-card-face--revealed">
                        <div
                          className={cx('revealed-card', !isRevealed && 'revealed-card--inactive')}
                          inert={!isRevealed ? true : undefined}
                        >
                          {revealedCopy}
                        </div>
                      </div>
                    </PaperStack>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="focus-lens-footer">
          <div
            className={cx('facedown-copy-block', hideRitualChrome && 'facedown-copy-block--hidden')}
            aria-hidden={hideRitualChrome}
          >
            <button
              aria-label={tapHint}
              className="facedown-reveal-action"
              disabled={isRevealed}
              onClick={onReveal}
              type="button"
            >
              <span className="facedown-reveal-action__text">{tapHint}</span>
            </button>
          </div>

          <div
            className={cx('revealed-actions-block', !isRevealed && 'revealed-actions-block--hidden')}
            aria-hidden={!isRevealed}
            inert={!isRevealed ? true : undefined}
          >
            {revealedActions}
          </div>
        </div>
      </div>
    </div>
  );
}
