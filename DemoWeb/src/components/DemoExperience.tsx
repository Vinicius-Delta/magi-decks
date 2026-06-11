'use client';

import { type CSSProperties, type PointerEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
const CARD_DRAG_THRESHOLD_RATIO = 0.3;

type CardStage = 'idle' | 'enter' | 'exit-confirm' | 'exit-flag';
type DragStatus = 'idle' | 'dragging' | 'returning' | 'committing';
type ResponseWaveFeedback = {
  originX: number;
  response: DemoResponse;
};

function createInitialAnswers() {
  return {} as Partial<Record<DemoCardId, DemoResponse>>;
}

function createProgressLabel(index: number, total: number) {
  return `${String(index).padStart(2, '0')}/${String(total).padStart(2, '0')}`;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function isInteractiveSurfaceTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  return Boolean(
    target.closest('button, a, input, textarea, select, [role="button"], [data-demo-interactive="true"]')
  );
}

export function DemoExperience() {
  const [locale, setLocale] = useState<DemoLocale>('en');
  const [phase, setPhase] = useState<DemoPhase>('intro');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState(createInitialAnswers);
  const [expandedCardId, setExpandedCardId] = useState<DemoCardId | null>(null);
  const [cardStage, setCardStage] = useState<CardStage>('enter');
  const [isFocusRevealAnimating, setIsFocusRevealAnimating] = useState(false);
  const [activePointerId, setActivePointerId] = useState<number | null>(null);
  const [dragOriginX, setDragOriginX] = useState<number | null>(null);
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [dragStatus, setDragStatus] = useState<DragStatus>('idle');
  const [dragSurfaceWidth, setDragSurfaceWidth] = useState(0);
  const [selectedDragResponse, setSelectedDragResponse] = useState<DemoResponse | null>(null);
  const [selectedResponseFeedback, setSelectedResponseFeedback] = useState<ResponseWaveFeedback | null>(null);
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
  const dragReturnTimerRef = useRef<number | null>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const dragOriginXRef = useRef<number | null>(null);
  const dragOffsetXRef = useRef(0);
  const dragStatusRef = useRef<DragStatus>('idle');
  const dragSurfaceWidthRef = useRef(0);
  const cardSurfaceRef = useRef<HTMLDivElement | null>(null);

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
    if (dragReturnTimerRef.current) {
      window.clearTimeout(dragReturnTimerRef.current);
      dragReturnTimerRef.current = null;
    }
  }, []);

  const resetDragState = useCallback(
    (options?: {
      keepOffset?: boolean;
      nextStatus?: DragStatus;
      nextResponse?: DemoResponse | null;
      nextWidth?: number;
    }) => {
      if (dragReturnTimerRef.current) {
        window.clearTimeout(dragReturnTimerRef.current);
        dragReturnTimerRef.current = null;
      }

      activePointerIdRef.current = null;
      dragOriginXRef.current = null;
      setActivePointerId(null);
      setDragOriginX(null);

      if (!options?.keepOffset) {
        dragOffsetXRef.current = 0;
        setDragOffsetX(0);
      }

      if (typeof options?.nextWidth === 'number') {
        dragSurfaceWidthRef.current = options.nextWidth;
        setDragSurfaceWidth(options.nextWidth);
      } else if (!options?.keepOffset) {
        dragSurfaceWidthRef.current = 0;
        setDragSurfaceWidth(0);
      }

      dragStatusRef.current = options?.nextStatus ?? 'idle';
      setDragStatus(dragStatusRef.current);
      setSelectedDragResponse(options?.nextResponse ?? null);
    },
    []
  );

  const setDragVisualOffset = useCallback((nextOffset: number) => {
    dragOffsetXRef.current = nextOffset;
    setDragOffsetX(nextOffset);
    setSelectedDragResponse(
      nextOffset === 0 ? null : nextOffset > 0 ? 'ja-fiz' : 'preciso-melhorar'
    );
  }, []);

  const measureCardSurfaceWidth = useCallback((surface?: HTMLDivElement | null) => {
    const width = Math.max(0, Math.round(surface?.getBoundingClientRect().width ?? 0));
    dragSurfaceWidthRef.current = width;
    setDragSurfaceWidth(width);
    return width;
  }, []);

  const getCardCommitThreshold = useCallback(
    (surface?: HTMLDivElement | null) => {
      const measuredWidth =
        measureCardSurfaceWidth(surface ?? cardSurfaceRef.current) || dragSurfaceWidthRef.current || 1;

      return Math.max(1, Math.round(measuredWidth * CARD_DRAG_THRESHOLD_RATIO));
    },
    [measureCardSurfaceWidth]
  );

  const animateCardBackToRest = useCallback(
    (nextWidth?: number) => {
      activePointerIdRef.current = null;
      dragOriginXRef.current = null;
      setActivePointerId(null);
      setDragOriginX(null);
      setSelectedDragResponse(null);

      if (isReducedMotion) {
        dragOffsetXRef.current = 0;
        setDragOffsetX(0);
        dragStatusRef.current = 'idle';
        setDragStatus('idle');
        if (typeof nextWidth === 'number') {
          dragSurfaceWidthRef.current = nextWidth;
          setDragSurfaceWidth(nextWidth);
        }
        return;
      }

      dragOffsetXRef.current = 0;
      setDragOffsetX(0);
      dragStatusRef.current = 'returning';
      setDragStatus('returning');
      if (typeof nextWidth === 'number') {
        dragSurfaceWidthRef.current = nextWidth;
        setDragSurfaceWidth(nextWidth);
      }

      if (dragReturnTimerRef.current) {
        window.clearTimeout(dragReturnTimerRef.current);
      }

      dragReturnTimerRef.current = window.setTimeout(() => {
        dragStatusRef.current = 'idle';
        setDragStatus('idle');
        dragReturnTimerRef.current = null;
      }, CARD_TRANSITION_MS);
    },
    [isReducedMotion]
  );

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

  useEffect(() => {
    if (phase !== 'cards') {
      resetDragState();
      setSelectedResponseFeedback(null);
      return;
    }

    measureCardSurfaceWidth(cardSurfaceRef.current);
  }, [currentCard?.id, measureCardSurfaceWidth, phase, resetDragState]);

  const resetDemo = useCallback(() => {
    clearPendingTimers();
    setLocale('en');
    setPhase('intro');
    setCurrentIndex(0);
    setAnswers(createInitialAnswers());
    setExpandedCardId(null);
    setCardStage('enter');
    setIsFocusRevealAnimating(false);
    resetDragState();
    setSelectedResponseFeedback(null);
  }, [clearPendingTimers, resetDragState]);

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
      resetDragState();
      setSelectedResponseFeedback(null);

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
    [currentIndex, resetDragState]
  );

  const handleAnswer = useCallback(
    (
      response: DemoResponse,
      options?: {
        fromDrag?: boolean;
        originX?: number;
      }
    ) => {
      if (!currentCard || phase !== 'cards' || cardStage === 'exit-confirm' || cardStage === 'exit-flag') {
        return;
      }

      const isFinalCard = currentIndex >= DEMO_CARD_COUNT - 1;
      const measuredWidth = dragSurfaceWidthRef.current || cardSurfaceRef.current?.getBoundingClientRect().width || 320;
      setAnswers((currentAnswers) => ({
        ...currentAnswers,
        [currentCard.id]: response,
      }));

      if (!options?.fromDrag) {
        resetDragState({ nextWidth: Math.round(measuredWidth) });
      }

      if (isFinalCard) {
        playCue('deck-complete');
      }

      if (isReducedMotion) {
        setSelectedResponseFeedback(null);
        handleAdvanceAfterAnswer(response);
        return;
      }

      setSelectedResponseFeedback({
        response,
        originX:
          options?.originX ??
          (response === 'ja-fiz' ? measuredWidth * 0.8 : measuredWidth * 0.2),
      });
      setCardStage(response === 'ja-fiz' ? 'exit-confirm' : 'exit-flag');
      transitionTimerRef.current = window.setTimeout(() => {
        handleAdvanceAfterAnswer(response);
      }, CARD_TRANSITION_MS);
    },
    [cardStage, currentCard, currentIndex, handleAdvanceAfterAnswer, isReducedMotion, phase, playCue, resetDragState]
  );

  const handleCardPointerDown = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (
        phase !== 'cards' ||
        !currentCard ||
        cardStage === 'exit-confirm' ||
        cardStage === 'exit-flag' ||
        dragStatusRef.current === 'returning' ||
        dragStatusRef.current === 'committing' ||
        event.button !== 0 ||
        isInteractiveSurfaceTarget(event.target)
      ) {
        return;
      }

      if (dragReturnTimerRef.current) {
        window.clearTimeout(dragReturnTimerRef.current);
        dragReturnTimerRef.current = null;
      }

      const nextWidth = measureCardSurfaceWidth(event.currentTarget);
      activePointerIdRef.current = event.pointerId;
      dragOriginXRef.current = event.clientX - dragOffsetXRef.current;
      dragStatusRef.current = 'dragging';
      setActivePointerId(event.pointerId);
      setDragOriginX(dragOriginXRef.current);
      setDragStatus('dragging');
      setDragSurfaceWidth(nextWidth);
      event.currentTarget.setPointerCapture(event.pointerId);
      event.preventDefault();
    },
    [cardStage, currentCard, measureCardSurfaceWidth, phase]
  );

  const handleCardPointerMove = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (activePointerIdRef.current !== event.pointerId || dragStatusRef.current !== 'dragging') {
        return;
      }

      const nextOffset = event.clientX - (dragOriginXRef.current ?? event.clientX);
      event.preventDefault();
      setDragVisualOffset(nextOffset);
    },
    [setDragVisualOffset]
  );

  const handleCardPointerUp = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (activePointerIdRef.current !== event.pointerId || dragStatusRef.current !== 'dragging') {
        return;
      }

      const surfaceWidth = measureCardSurfaceWidth(event.currentTarget);
      const threshold = getCardCommitThreshold(event.currentTarget);
      const nextOffset = dragOffsetXRef.current;
      const originX = clamp(event.clientX - event.currentTarget.getBoundingClientRect().left, 0, surfaceWidth || 1);

      if (nextOffset >= threshold) {
        if (isReducedMotion) {
          resetDragState({ nextWidth: surfaceWidth });
        } else {
          activePointerIdRef.current = null;
          dragOriginXRef.current = null;
          dragStatusRef.current = 'committing';
          setActivePointerId(null);
          setDragOriginX(null);
          setDragStatus('committing');
          setDragSurfaceWidth(surfaceWidth);
        }

        handleAnswer('ja-fiz', { fromDrag: true, originX });
        return;
      }

      if (nextOffset <= -threshold) {
        if (isReducedMotion) {
          resetDragState({ nextWidth: surfaceWidth });
        } else {
          activePointerIdRef.current = null;
          dragOriginXRef.current = null;
          dragStatusRef.current = 'committing';
          setActivePointerId(null);
          setDragOriginX(null);
          setDragStatus('committing');
          setDragSurfaceWidth(surfaceWidth);
        }

        handleAnswer('preciso-melhorar', { fromDrag: true, originX });
        return;
      }

      animateCardBackToRest(surfaceWidth);
    },
    [animateCardBackToRest, getCardCommitThreshold, handleAnswer, isReducedMotion, measureCardSurfaceWidth, resetDragState]
  );

  const handleCardPointerCancel = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (activePointerIdRef.current !== event.pointerId || dragStatusRef.current !== 'dragging') {
        return;
      }

      animateCardBackToRest(measureCardSurfaceWidth(event.currentTarget));
    },
    [animateCardBackToRest, measureCardSurfaceWidth]
  );

  const handleCardLostPointerCapture = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (activePointerIdRef.current !== event.pointerId || dragStatusRef.current !== 'dragging') {
        return;
      }

      animateCardBackToRest(measureCardSurfaceWidth(event.currentTarget));
    },
    [animateCardBackToRest, measureCardSurfaceWidth]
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

  const isCardExiting = cardStage === 'exit-confirm' || cardStage === 'exit-flag';
  const isCardBusy = isCardExiting || dragStatus === 'committing' || dragStatus === 'returning';
  const dragThreshold = Math.max(1, Math.round((dragSurfaceWidth || 1) * CARD_DRAG_THRESHOLD_RATIO));
  const dragProgress = clamp(Math.abs(dragOffsetX) / dragThreshold, 0, 1);
  const dragProgressRight = dragOffsetX > 0 ? dragProgress : 0;
  const dragProgressLeft = dragOffsetX < 0 ? dragProgress : 0;
  const dragSurfaceStyle = {
    '--card-drag-x': `${dragOffsetX}px`,
    '--card-drag-progress': dragProgress.toFixed(3),
    '--card-drag-progress-right': dragProgressRight.toFixed(3),
    '--card-drag-progress-left': dragProgressLeft.toFixed(3),
    '--card-wave-origin-x': `${
      selectedResponseFeedback?.originX ?? (dragSurfaceWidth > 0 ? dragSurfaceWidth / 2 : 160)
    }px`,
  } as CSSProperties;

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
              frontClassName={cx(
                'card-surface',
                dragStatus === 'dragging' && 'is-dragging',
                dragStatus === 'returning' && 'is-returning',
                dragStatus === 'committing' && 'is-committing'
              )}
              frontProps={{
                'aria-label': currentCard.affirmacao,
                'data-active-pointer': activePointerId !== null ? 'true' : undefined,
                'data-drag-origin': dragOriginX === null ? undefined : String(dragOriginX),
                'data-drag-response': selectedDragResponse ?? undefined,
                'data-drag-status': dragStatus,
                onDragStart: (event) => event.preventDefault(),
                onLostPointerCapture: handleCardLostPointerCapture,
                onPointerCancel: handleCardPointerCancel,
                onPointerDown: handleCardPointerDown,
                onPointerMove: handleCardPointerMove,
                onPointerUp: handleCardPointerUp,
                style: dragSurfaceStyle,
              }}
              frontRef={cardSurfaceRef}
              key={`${currentCard.id}-${cardStage}`}
              themeId={currentCard.themeId}
              tone="deck"
            >
              {!isReducedMotion && selectedResponseFeedback ? (
                <div
                  aria-hidden="true"
                  className={cx(
                    'card-surface__response-wave',
                    selectedResponseFeedback.response === 'ja-fiz'
                      ? 'card-surface__response-wave--confirm'
                      : 'card-surface__response-wave--flag'
                  )}
                />
              ) : null}
              <div aria-hidden="true" className="card-surface__feedback card-surface__feedback--confirm" />
              <div aria-hidden="true" className="card-surface__feedback card-surface__feedback--flag" />
              <div
                aria-hidden="true"
                className="card-surface__swipe-label card-surface__swipe-label--confirm"
              >
                {copy.decisionYes}
              </div>
              <div
                aria-hidden="true"
                className="card-surface__swipe-label card-surface__swipe-label--flag"
              >
                {copy.decisionNo}
              </div>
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
            </PaperStack>
            <div className="decision-row">
              <AppButton
                aria-pressed={currentCardAnswer === 'preciso-melhorar'}
                className="decision-row__button"
                disabled={isCardBusy}
                onClick={() => handleAnswer('preciso-melhorar')}
                variant="decisionNo"
              >
                {copy.decisionNo}
              </AppButton>
              <AppButton
                aria-pressed={currentCardAnswer === 'ja-fiz'}
                className="decision-row__button"
                disabled={isCardBusy}
                onClick={() => handleAnswer('ja-fiz')}
                variant="decisionYes"
              >
                {copy.decisionYes}
              </AppButton>
            </div>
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
