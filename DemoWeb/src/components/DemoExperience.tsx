'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DEMO_CARD_COUNT, type DemoCardId, getDemoDeck } from '@/content/demoDeck';
import { DEMO_COPY } from '@/content/demoCopy';
import { AppButton } from '@/components/AppButton';
import { PaperStack } from '@/components/PaperStack';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SegmentedProgress } from '@/components/SegmentedProgress';
import { cx, getDeckCssVars } from '@/lib/designSystem';
import { getFullAppUrl } from '@/lib/fullAppUrl';
import type { DemoLocale, DemoPhase, DemoResponse } from '@/lib/demoTypes';
import { useReducedMotionPreference } from '@/lib/useReducedMotionPreference';
import { useSonicFeedback } from '@/lib/useSonicFeedback';

const CARD_TRANSITION_MS = 220;
const SORTING_TRANSITION_MS = 840;
const REVIEW_AUTO_EXPAND_MS = 180;
const FOCUS_REVEAL_MS = 720;
const PREVIEW_THEME_IDS = ['curriculo', 'portfolio', 'linkedin'] as const;

type CardStage = 'idle' | 'enter' | 'exit-confirm' | 'exit-flag';

function createInitialAnswers() {
  return {} as Partial<Record<DemoCardId, DemoResponse>>;
}

function createProgressLabel(index: number, total: number) {
  return `${String(index).padStart(2, '0')}/${String(total).padStart(2, '0')}`;
}

export function DemoExperience() {
  const [locale, setLocale] = useState<DemoLocale>('en');
  const [phase, setPhase] = useState<DemoPhase>('intro');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState(createInitialAnswers);
  const [expandedCardId, setExpandedCardId] = useState<DemoCardId | null>(null);
  const [cardStage, setCardStage] = useState<CardStage>('enter');
  const [isFocusRevealAnimating, setIsFocusRevealAnimating] = useState(false);
  const isReducedMotion = useReducedMotionPreference();
  const { playCue } = useSonicFeedback();
  const fullAppUrl = getFullAppUrl();
  const copy = DEMO_COPY[locale];
  const cards = useMemo(() => getDemoDeck(locale), [locale]);
  const currentCard = cards[currentIndex];
  const flaggedCards = useMemo(
    () => cards.filter((card) => answers[card.id as DemoCardId] === 'preciso-melhorar'),
    [answers, cards]
  );
  const hasFlaggedCards = flaggedCards.length > 0;
  const currentCardAnswer = currentCard ? answers[currentCard.id as DemoCardId] : undefined;
  const progressLabel = createProgressLabel(currentIndex + 1, DEMO_CARD_COUNT);
  const transitionTimerRef = useRef<number | null>(null);
  const sortingTimerRef = useRef<number | null>(null);
  const reviewExpandTimerRef = useRef<number | null>(null);
  const focusRevealTimerRef = useRef<number | null>(null);

  const clearPendingTimers = useCallback(() => {
    if (transitionTimerRef.current) {
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
    if (sortingTimerRef.current) {
      window.clearTimeout(sortingTimerRef.current);
      sortingTimerRef.current = null;
    }
    if (reviewExpandTimerRef.current) {
      window.clearTimeout(reviewExpandTimerRef.current);
      reviewExpandTimerRef.current = null;
    }
    if (focusRevealTimerRef.current) {
      window.clearTimeout(focusRevealTimerRef.current);
      focusRevealTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearPendingTimers, [clearPendingTimers]);

  useEffect(() => {
    if (cardStage !== 'enter' || isReducedMotion) {
      return;
    }

    transitionTimerRef.current = window.setTimeout(() => {
      setCardStage('idle');
    }, CARD_TRANSITION_MS);

    return () => {
      if (transitionTimerRef.current) {
        window.clearTimeout(transitionTimerRef.current);
        transitionTimerRef.current = null;
      }
    };
  }, [cardStage, isReducedMotion]);

  useEffect(() => {
    if (phase !== 'sorting') {
      return;
    }

    sortingTimerRef.current = window.setTimeout(() => {
      setExpandedCardId(null);
      setPhase(hasFlaggedCards ? 'review' : 'focus-prereveal');
    }, isReducedMotion ? 0 : SORTING_TRANSITION_MS);

    return () => {
      if (sortingTimerRef.current) {
        window.clearTimeout(sortingTimerRef.current);
        sortingTimerRef.current = null;
      }
    };
  }, [hasFlaggedCards, isReducedMotion, phase]);

  useEffect(() => {
    if (phase !== 'review' || flaggedCards.length === 0) {
      return;
    }

    const firstFlaggedId = flaggedCards[0]?.id as DemoCardId | undefined;
    if (!firstFlaggedId) {
      return;
    }

    if (isReducedMotion) {
      setExpandedCardId(firstFlaggedId);
      return;
    }

    reviewExpandTimerRef.current = window.setTimeout(() => {
      setExpandedCardId((currentValue) => currentValue ?? firstFlaggedId);
    }, REVIEW_AUTO_EXPAND_MS);

    return () => {
      if (reviewExpandTimerRef.current) {
        window.clearTimeout(reviewExpandTimerRef.current);
        reviewExpandTimerRef.current = null;
      }
    };
  }, [flaggedCards, isReducedMotion, phase]);

  const resetDemo = useCallback(() => {
    clearPendingTimers();
    setLocale('en');
    setPhase('intro');
    setCurrentIndex(0);
    setAnswers(createInitialAnswers());
    setExpandedCardId(null);
    setCardStage('enter');
    setIsFocusRevealAnimating(false);
  }, [clearPendingTimers]);

  const handleLocaleChange = useCallback((nextLocale: DemoLocale) => {
    setLocale(nextLocale);
  }, []);

  const handleStart = useCallback(() => {
    playCue('deck-start');
    setCurrentIndex(0);
    setExpandedCardId(null);
    setCardStage('enter');
    setPhase('cards');
  }, [playCue]);

  const handleAdvanceAfterAnswer = useCallback(
    (response: DemoResponse) => {
      const isFinalCard = currentIndex >= DEMO_CARD_COUNT - 1;

      if (isFinalCard) {
        setPhase('sorting');
        setCardStage('enter');
        return;
      }

      setCurrentIndex((currentValue) => currentValue + 1);
      setCardStage('enter');
      if (response === 'preciso-melhorar') {
        setExpandedCardId(null);
      }
    },
    [currentIndex]
  );

  const handleAnswer = useCallback(
    (response: DemoResponse) => {
      if (!currentCard || phase !== 'cards') {
        return;
      }

      const isFinalCard = currentIndex >= DEMO_CARD_COUNT - 1;
      setAnswers((currentAnswers) => ({
        ...currentAnswers,
        [currentCard.id]: response,
      }));

      if (isFinalCard) {
        playCue('deck-complete');
      }

      if (isReducedMotion) {
        handleAdvanceAfterAnswer(response);
        return;
      }

      setCardStage(response === 'ja-fiz' ? 'exit-confirm' : 'exit-flag');
      transitionTimerRef.current = window.setTimeout(() => {
        handleAdvanceAfterAnswer(response);
      }, CARD_TRANSITION_MS);
    },
    [currentCard, currentIndex, handleAdvanceAfterAnswer, isReducedMotion, phase, playCue]
  );

  const handleReviewToggle = useCallback((cardId: DemoCardId) => {
    setExpandedCardId((currentValue) => (currentValue === cardId ? null : cardId));
  }, []);

  const handleOpenFocusLens = useCallback(() => {
    setPhase('focus-prereveal');
  }, []);

  const handleRevealFocusLens = useCallback(() => {
    if (isFocusRevealAnimating) {
      return;
    }

    playCue('ritual-reveal');

    if (isReducedMotion) {
      setPhase('focus-revealed');
      return;
    }

    setIsFocusRevealAnimating(true);
    focusRevealTimerRef.current = window.setTimeout(() => {
      setIsFocusRevealAnimating(false);
      setPhase('focus-revealed');
    }, FOCUS_REVEAL_MS);
  }, [isFocusRevealAnimating, isReducedMotion, playCue]);

  const revealCopy = hasFlaggedCards
    ? {
        title: copy.flaggedCtaTitle,
        body: copy.flaggedCtaBody,
        primary: copy.flaggedCtaPrimary,
      }
    : {
        title: copy.noGapCtaTitle,
        body: copy.noGapCtaBody,
        primary: copy.noGapCtaPrimary,
      };
  const revealedCopyBlock = (
    <div className="revealed-card__copy">
      <h2 className="revealed-card__title">{revealCopy.title}</h2>
      <p className="revealed-card__body">{revealCopy.body}</p>
    </div>
  );

  const headerTrailing = (
    <div className="language-toggle" aria-label={copy.languageLabel}>
      <button
        className={cx('language-toggle__button', locale === 'en' && 'is-active')}
        onClick={() => handleLocaleChange('en')}
        type="button"
      >
        EN
      </button>
      <button
        className={cx('language-toggle__button', locale === 'pt-BR' && 'is-active')}
        onClick={() => handleLocaleChange('pt-BR')}
        type="button"
      >
        PT-BR
      </button>
    </div>
  );

  return (
    <section className="demo-shell" lang={locale}>
      <div className="demo-shell__inner">
        {phase === 'intro' ? (
          <div className="intro-layout">
            <div className="intro-utility-bar">
              <div className="intro-utility-bar__identity">
                <span className="intro-utility-bar__title">{copy.appName}</span>
              </div>
              {headerTrailing}
            </div>

            <div className="intro-panel">
              <div className="intro-panel__hero">
                <h1 className="intro-panel__title">{copy.introTitle}</h1>
                <p className="intro-panel__body">{copy.introBody}</p>
              </div>

              <div className="intro-panel__preview">
                <div className="intro-deck-list" aria-label={copy.introDeckPreviewTitle}>
                  {PREVIEW_THEME_IDS.map((themeId) => (
                    <div key={themeId} className="intro-deck-row" style={getDeckCssVars(themeId)}>
                      <div className="intro-deck-row__eyebrow">
                        <span className="intro-deck-row__name">{copy.sectionLabels[themeId]}</span>
                      </div>
                      <div className="intro-deck-row__checks">
                        {copy.introDeckPreview[themeId].map((item) => (
                          <span key={item} className="intro-deck-row__check">
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="intro-panel__actions">
                <AppButton className="intro-panel__action" onClick={handleStart} variant="primary">
                  {copy.introPrimary}
                </AppButton>
              </div>
            </div>
          </div>
        ) : null}

        {phase === 'cards' && currentCard ? (
          <>
            <ScreenHeader
              topTitle={copy.deckTitle}
              bottomContent={(
                <div className="progress-wrap" aria-label={progressLabel}>
                  <SegmentedProgress
                    activeCount={currentIndex + 1}
                    count={DEMO_CARD_COUNT}
                    themeId={currentCard.themeId}
                  />
                </div>
              )}
            />

            <PaperStack
              className={cx(
                'card-stack',
                cardStage === 'enter' && 'card-stage--enter',
                cardStage === 'exit-confirm' && 'card-stage--exit-confirm',
                cardStage === 'exit-flag' && 'card-stage--exit-flag'
              )}
              frontClassName="card-surface"
              key={`${currentCard.id}-${cardStage}`}
              themeId={currentCard.themeId}
              tone="deck"
            >
              <div className="card-surface__top-row">
                <span className="section-chip" style={getDeckCssVars(currentCard.themeId)}>
                  {copy.sectionLabels[currentCard.themeId]}
                </span>
                <span className="progress-pill">{progressLabel}</span>
              </div>
              <div className="card-surface__body">
                <h2 className="card-surface__prompt">{currentCard.affirmacao}</h2>
                <p className="card-surface__tip">{currentCard.dica}</p>
              </div>
              <div className="decision-row">
                <AppButton
                  aria-pressed={currentCardAnswer === 'preciso-melhorar'}
                  className="decision-row__button"
                  disabled={cardStage === 'exit-confirm' || cardStage === 'exit-flag'}
                  onClick={() => handleAnswer('preciso-melhorar')}
                  variant="decisionNo"
                >
                  {copy.decisionNo}
                </AppButton>
                <AppButton
                  aria-pressed={currentCardAnswer === 'ja-fiz'}
                  className="decision-row__button"
                  disabled={cardStage === 'exit-confirm' || cardStage === 'exit-flag'}
                  onClick={() => handleAnswer('ja-fiz')}
                  variant="decisionYes"
                >
                  {copy.decisionYes}
                </AppButton>
              </div>
            </PaperStack>
          </>
        ) : null}

        {phase === 'sorting' ? (
          <div className="sorting-screen" role="status" aria-live="polite">
            <p className="sorting-screen__label">{copy.sorting}</p>
          </div>
        ) : null}

        {phase === 'review' ? (
          <>
            <ScreenHeader
              topTitle={copy.reviewTopTitle}
              mainTitle={copy.reviewMainTitle(flaggedCards.length)}
              subtitle={copy.reviewSubtitle}
            />

            <div className="review-summary">
              <div className="review-list">
                {flaggedCards.map((card, index) => {
                  const isExpanded = expandedCardId === card.id;

                  return (
                    <div
                      key={card.id}
                      className={cx('review-item', isExpanded && 'is-expanded')}
                      style={getDeckCssVars(card.themeId)}
                    >
                      <button
                        className="review-item__trigger"
                        onClick={() => handleReviewToggle(card.id as DemoCardId)}
                        type="button"
                      >
                        <span className="review-item__index">{String(index + 1).padStart(2, '0')}</span>
                        <span className="review-item__title-shell">
                          <span className="review-item__title">{card.tituloAcao}</span>
                        </span>
                        <span className="review-item__chevron" aria-hidden="true">
                          ›
                        </span>
                      </button>
                      <div className="review-item__details">
                        <div className="review-item__details-inner">
                          <p className="review-item__prompt">{card.affirmacao}</p>
                          <p className="review-item__tip">{card.dica}</p>
                          <ol className="review-item__steps">
                            {card.passos.map((step, stepIndex) => (
                              <li key={step} className="review-item__step">
                                <span className="review-item__step-badge">{stepIndex + 1}</span>
                                <span>{step}</span>
                              </li>
                            ))}
                          </ol>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <AppButton className="review-summary__action" onClick={handleOpenFocusLens} variant="primary">
                {copy.openFocusLens}
              </AppButton>
            </div>
          </>
        ) : null}

        {(phase === 'focus-prereveal' || phase === 'focus-revealed') ? (
          <>
            <PaperStack className="focus-stack" frontClassName="focus-card" tone="focus">
              {phase === 'focus-prereveal' ? (
                <div className={cx('focus-flip-shell', isFocusRevealAnimating && 'is-flipping')}>
                  <div className="focus-flip-shell__inner">
                    <div className="focus-flip-shell__face focus-flip-shell__face--front">
                      <div className="focus-card__artwork" aria-hidden="true">
                        <div className="focus-card__seal">
                          <div className="focus-card__seal-outer">
                            <div className="focus-card__seal-inner" />
                          </div>
                        </div>
                      </div>
                      <div className="focus-card__copy">
                        <h2 className="focus-card__title">{copy.focusLensTitle}</h2>
                        <p className="focus-card__body">{copy.focusLensBody}</p>
                        <AppButton
                          className="focus-card__action"
                          onClick={handleRevealFocusLens}
                          variant="secondary"
                        >
                          {copy.focusLensAction}
                        </AppButton>
                      </div>
                    </div>
                    <div className="focus-flip-shell__face focus-flip-shell__face--back" aria-hidden="true">
                      {revealedCopyBlock}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="revealed-card">
                  {revealedCopyBlock}
                  <div className="revealed-card__actions">
                    <AppButton
                      className="revealed-card__primary"
                      href={fullAppUrl}
                      rel="noreferrer"
                      target="_blank"
                      variant="primary"
                    >
                      {revealCopy.primary}
                    </AppButton>
                    <AppButton className="revealed-card__secondary" onClick={resetDemo} variant="secondary">
                      {copy.restart}
                    </AppButton>
                  </div>
                </div>
              )}
            </PaperStack>
          </>
        ) : null}
      </div>
    </section>
  );
}
