import type { ReactNode } from 'react';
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
  const showFlatRevealed = isReducedMotion && isRevealed;
  const showFlippedState = !isReducedMotion && (isFlipping || isRevealed);
  const hideRitualChrome = isRevealed || isFlipping;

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
                        type="button"
                      >
                        <div className="facedown-card-face">
                          <FacedownCardArtwork />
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
