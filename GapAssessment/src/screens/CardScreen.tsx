import React, { useEffect, useState, useCallback, useContext, useMemo, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  BackHandler,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withDelay,
  runOnJS,
  interpolate,
  interpolateColor,
  Extrapolation,
  Easing,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import type { CardScreenProps } from '../navigation/types';
import { getDeckById } from '../data/decks';
import { useLockedCompactTitle } from '../hooks/useLockedCompactTitle';
import { useLocale } from '../i18n/LocaleContext';
import type { CardResponse } from '../types';
import { deleteResponseAndReturnState, loadDeckState, saveResponseAndReturnState } from '../storage/deckStorage';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';
import { getSharedTransitionProps } from '../utils/sharedTransitionProps';
import { triggerDiagnosticHaptic } from '../utils/diagnosticHaptics';
import { triggerSonicFeedback } from '../utils/sonicFeedback';
import { WEB_APP_CONTENT_MAX_WIDTH, WEB_APP_FOREGROUND_FRAME, getScreenFrameStyle } from '../theme/layout';
import { COLORS, FONT_FAMILIES, FONT_WEIGHT, RADII, SPACING, TITLE_ROLES, TYPE_SCALE, ZERO_INSETS, withAlpha } from '../theme/tokens';

const CARD_DECK_THEMES = {
  curriculo: {
    surface: COLORS.curriculoSurface,
    surfaceMuted: COLORS.curriculoSurfaceMuted,
    border: COLORS.curriculoBorder,
    accent: COLORS.curriculoAccent,
  },
  portfolio: {
    surface: COLORS.portfolioSurface,
    surfaceMuted: COLORS.portfolioSurfaceMuted,
    border: COLORS.portfolioBorder,
    accent: COLORS.portfolioAccent,
  },
  linkedin: {
    surface: COLORS.linkedinSurface,
    surfaceMuted: COLORS.linkedinSurfaceMuted,
    border: COLORS.linkedinBorder,
    accent: COLORS.linkedinAccent,
  },
} as const;

type PendingCardTransition =
  | { type: 'next' }
  | { type: 'undo'; offset: number };

type SelectedResponseFeedback = {
  cardId: string;
  response: CardResponse;
  originX: number;
};

const RESPONSE_WAVE_SIZE = 520;
const CARD_ENTER_MS = 220;
const CARD_ENTER_EASE = Easing.bezier(0.22, 1, 0.36, 1);

export function CardScreen({ route, navigation }: CardScreenProps) {
  const isWeb = Platform.OS === 'web';
  const insets = useContext(SafeAreaInsetsContext) ?? ZERO_INSETS;
  const { t, locale } = useLocale();
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const { deckId } = route.params;
  const deck = getDeckById(deckId, locale);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isUndoSubmitting, setIsUndoSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [screenError, setScreenError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const isReducedMotion = useReducedMotionPreference() === true;
  const [answeredCount, setAnsweredCount] = useState(0);
  const [selectedResponse, setSelectedResponse] = useState<SelectedResponseFeedback | null>(null);

  const translateX = useSharedValue(0);
  const isHovered = useSharedValue(0);
  const screenOpacity = useSharedValue(1);
  const screenTranslateX = useSharedValue(0);
  const hintOpacity = useSharedValue(1);
  const cardOpacity = useSharedValue(1);
  const cardEnterProgress = useSharedValue(isReducedMotion ? 1 : 0);
  const waveProgress = useSharedValue(0);
  const pendingCardTransitionRef = useRef<PendingCardTransition | null>(null);

  useEffect(() => {
    if (answeredCount === 0) {
      hintOpacity.value = 1;
      return;
    }

    if (isReducedMotion) {
      hintOpacity.value = 0;
      return;
    }

    hintOpacity.value = withTiming(0, { duration: 220, easing: Easing.out(Easing.quad) });
  }, [answeredCount, hintOpacity, isReducedMotion]);

  const handleBackNavigation = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
      return;
    }

    navigation.navigate('Home');
  }, [navigation]);

  const loadState = useCallback(async () => {
    setIsLoading(true);
    setScreenError(null);
    setActionError(null);

    if (!deck) {
      setScreenError(t('card.error.notFound'));
      setIsLoading(false);
      return;
    }

    try {
      const state = await loadDeckState(deckId);
      if (!state) {
        setScreenError(t('card.error.loadFailed'));
        return;
      }

      const nextAnsweredCount = Object.keys(state.answers).length;
      setAnsweredCount(nextAnsweredCount);
      if (nextAnsweredCount >= deck.cards.length) {
        navigation.replace('Review', { deckId });
        return;
      }

      const firstUnanswered = deck.cards.findIndex((card) => !state.answers[card.id]);
      if (firstUnanswered >= 0) {
        setCurrentIndex(firstUnanswered);
      }
    } catch (error) {
      console.error('Failed to load deck state:', error);
      setScreenError(t('card.error.loadFailed'));
    } finally {
      setIsLoading(false);
    }
  }, [deck, deckId, navigation]);

  useEffect(() => {
    loadState();
  }, [loadState]);

  useEffect(() => {
    if (isLoading) {
      return;
    }

    if (isReducedMotion) {
      cardEnterProgress.value = 1;
      return;
    }

    cardEnterProgress.value = 0;
    cardEnterProgress.value = withTiming(1, {
      duration: CARD_ENTER_MS,
      easing: CARD_ENTER_EASE,
    });
  }, [cardEnterProgress, currentIndex, isLoading, isReducedMotion]);

  useEffect(() => {
    const pendingTransition = pendingCardTransitionRef.current;
    if (!pendingTransition) {
      return;
    }

    pendingCardTransitionRef.current = null;
    waveProgress.value = 0;

    if (pendingTransition.type === 'next') {
      if (isReducedMotion) {
        cardOpacity.value = 1;
      } else {
        cardOpacity.value = withTiming(1, { duration: 160, easing: Easing.out(Easing.quad) });
      }
      return;
    }

    if (isReducedMotion) {
      translateX.value = 0;
      cardOpacity.value = 1;
      setIsAnimating(false);
      return;
    }

    translateX.value = pendingTransition.offset;
    cardOpacity.value = 0;
    translateX.value = withTiming(0, {
      duration: 220,
      easing: Easing.bezier(0.22, 1, 0.36, 1),
    });
    cardOpacity.value = withTiming(
      1,
      {
        duration: 200,
        easing: Easing.out(Easing.quad),
      },
      () => {
        runOnJS(setIsAnimating)(false);
      }
    );
  }, [cardOpacity, currentIndex, isReducedMotion, translateX, waveProgress]);

  const currentCard = deck?.cards[currentIndex] ?? null;
  const activeSelectedResponse =
    selectedResponse && selectedResponse.cardId === currentCard?.id ? selectedResponse.response : null;
  const { useCompactTitle: useCompactAffirmation, handleTextLayout: handleAffirmationLayout } =
    useLockedCompactTitle(currentCard?.id ?? currentIndex);
  const totalCards = deck?.cards.length ?? 0;
  const progressText = `${String(currentIndex + 1).padStart(2, '0')}/${String(totalCards).padStart(2, '0')}`;
  const foregroundWidth = isWeb ? Math.min(windowWidth, WEB_APP_CONTENT_MAX_WIDTH) : windowWidth;
  const cardContentWidth = Math.max(1, foregroundWidth - SPACING.screen * 2);
  const swipeThreshold = Math.round(foregroundWidth * 0.3);
  const screenFrameStyle = useMemo(() => getScreenFrameStyle(insets), [insets.bottom, insets.top]);
  const cardStackHeight = Math.max(330, Math.min(420, Math.round(windowHeight * 0.515)));
  const cardStackContainerStyle = useMemo(() => ({ height: cardStackHeight }), [cardStackHeight]);
  const cardStackSurfaceStyle = useMemo(
    () => ({ minHeight: cardStackHeight, maxHeight: cardStackHeight }),
    [cardStackHeight]
  );
  const cardDeckTheme = CARD_DECK_THEMES[deckId as keyof typeof CARD_DECK_THEMES] ?? CARD_DECK_THEMES.curriculo;
  const decorativeCardBackStyle = useMemo(
    () => ({
      backgroundColor: COLORS.paperBurn,
      borderColor: COLORS.hairline,
    }),
    []
  );
  const decorativeCardFrontStyle = useMemo(
    () => ({
      backgroundColor: COLORS.canvas,
      borderColor: COLORS.hairline,
    }),
    []
  );
  const activeSegmentStyle = useMemo(
    () => ({ backgroundColor: withAlpha(cardDeckTheme.accent, 0.62) }),
    [cardDeckTheme]
  );
  const cardDeckSurfaceStyle = useMemo(
    () => ({
      backgroundColor: withAlpha(COLORS.surface, 0.96),
      borderColor: withAlpha(cardDeckTheme.border, 0.34),
    }),
    [cardDeckTheme]
  );
  const webCardCursorStyle = useMemo(
    () => Platform.select({
      web: { cursor: isAnimating || isDragging ? 'grabbing' : 'grab' } as any,
      default: {},
    }),
    [isAnimating, isDragging]
  );

  useFocusEffect(
    useCallback(() => {
      if (isReducedMotion) {
        screenOpacity.value = 1;
        screenTranslateX.value = 0;
      } else {
        screenOpacity.value = 0;
        screenTranslateX.value = 28;

        const delay = 120;

        screenOpacity.value = withDelay(
          delay,
          withTiming(1, {
            duration: 220,
            easing: Easing.bezier(0.22, 1, 0.36, 1),
          })
        );
        screenTranslateX.value = withDelay(
          delay,
          withTiming(0, {
            duration: 220,
            easing: Easing.bezier(0.22, 1, 0.36, 1),
          })
        );
      }

      if (Platform.OS !== 'android') {
        return undefined;
      }

      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        handleBackNavigation();
        return true;
      });

      return () => subscription.remove();
    }, [handleBackNavigation, isReducedMotion, screenOpacity, screenTranslateX])
  );

  const goToNext = useCallback(() => {
    if (!deck) {
      setIsAnimating(false);
      return;
    }

    const nextIndex = currentIndex + 1;
    translateX.value = 0;

    if (nextIndex >= deck.cards.length) {
      setIsAnimating(false);
      if (isReducedMotion) {
        navigation.replace('Review', { deckId });
        return;
      }
      screenOpacity.value = withTiming(
        0,
        { duration: 180, easing: Easing.out(Easing.quad) },
        () => {
          runOnJS(navigation.replace)('Review', { deckId });
        }
      );
      return;
    }

    cardOpacity.value = 0;
    pendingCardTransitionRef.current = { type: 'next' };
    setCurrentIndex(nextIndex);
    setIsAnimating(false);
  }, [currentIndex, deck, deckId, isReducedMotion, navigation, screenOpacity, translateX, cardOpacity]);

  const doSaveAndAdvance = useCallback(
    async (response: CardResponse) => {
      if (!currentCard) {
        setIsAnimating(false);
        return;
      }
      try {
        setActionError(null);
        const nextState = await saveResponseAndReturnState(deckId, currentCard.id, response);
        const isFinalCardResponse = deck ? Object.keys(nextState.answers).length >= deck.cards.length : false;

        if (isFinalCardResponse) {
          await triggerDiagnosticHaptic('deck-complete');
          triggerSonicFeedback('deck-complete');
        } else {
          await triggerDiagnosticHaptic(response === 'ja-fiz' ? 'answer-confirm' : 'answer-flag');
        }
        setAnsweredCount(Object.keys(nextState.answers).length);
        goToNext();
      } catch (error) {
        console.error('Failed to save response:', error);
        setIsAnimating(false);
        setSelectedResponse(null);
        waveProgress.value = 0;
        setActionError(t('card.error.loadFailed'));
      }
    },
    [currentCard, deck, deckId, goToNext, waveProgress]
  );

  const handleUndoResponse = useCallback(async () => {
    if (!deck || isAnimating || isUndoSubmitting || currentIndex === 0) {
      return;
    }

    const previousCard = deck.cards[currentIndex - 1];
    if (!previousCard) {
      return;
    }

    try {
      setActionError(null);
      setIsUndoSubmitting(true);
      setIsAnimating(true);
      const { deletedAnswer, state } = await deleteResponseAndReturnState(deckId, previousCard.id);
      const previousResponse = deletedAnswer?.response;
      setAnsweredCount(Object.keys(state.answers).length);
      triggerSonicFeedback('undo-reverse');

      if (isReducedMotion) {
        translateX.value = 0;
        cardOpacity.value = 1;
        setSelectedResponse(null);
        waveProgress.value = 0;
        setCurrentIndex(currentIndex - 1);
        setIsAnimating(false);
        return;
      }

      const undoOffset = Math.min(foregroundWidth * 0.18, 72);
      pendingCardTransitionRef.current = {
        type: 'undo',
        offset: previousResponse === 'ja-fiz' ? undoOffset : -undoOffset,
      };
      setSelectedResponse(null);
      waveProgress.value = 0;
      setCurrentIndex(currentIndex - 1);
    } catch (error) {
      console.error('Failed to undo response:', error);
      setIsAnimating(false);
      setSelectedResponse(null);
      waveProgress.value = 0;
      setActionError(t('card.error.loadFailed'));
    } finally {
      setIsUndoSubmitting(false);
    }
  }, [cardOpacity, currentIndex, deck, deckId, foregroundWidth, isAnimating, isReducedMotion, isUndoSubmitting, translateX, waveProgress]);

  const handleResponse = useCallback(
    (response: CardResponse, originX?: number) => {
      if (!currentCard || isAnimating || isUndoSubmitting) return;
      setIsAnimating(true);

      const isFinalCardResponse = deck ? currentIndex === deck.cards.length - 1 : false;
      const sonicCue = response === 'ja-fiz' ? 'answer-confirm' : 'answer-flag';

      if (!isFinalCardResponse) {
        triggerSonicFeedback(sonicCue);
      }

      if (isReducedMotion) {
        setSelectedResponse(null);
        waveProgress.value = 0;
        doSaveAndAdvance(response);
        return;
      }

      setSelectedResponse({
        cardId: currentCard.id,
        response,
        originX: originX ?? (response === 'ja-fiz' ? cardContentWidth * 0.8 : cardContentWidth * 0.2),
      });
      waveProgress.value = 0;
      waveProgress.value = withTiming(1, {
        duration: 220,
        easing: Easing.out(Easing.quad),
      });

      const flyX = response === 'ja-fiz' ? foregroundWidth * 1.4 : -foregroundWidth * 1.4;
      translateX.value = withTiming(flyX, { duration: 300, easing: Easing.bezier(0.4, 0, 1, 1) });
      cardOpacity.value = withTiming(
        0,
        { duration: 260, easing: Easing.out(Easing.quad) },
        () => {
          runOnJS(doSaveAndAdvance)(response);
        }
      );
    },
    [cardContentWidth, currentCard, foregroundWidth, isAnimating, isReducedMotion, isUndoSubmitting, doSaveAndAdvance, translateX, cardOpacity, waveProgress]
  );

  const animateSwipe = useCallback(
    (direction: 'left' | 'right') => {
      handleResponse(direction === 'right' ? 'ja-fiz' : 'preciso-melhorar');
    },
    [handleResponse]
  );

  const panGesture = useMemo(() => {
    const gesture = Gesture.Pan();

    if (Platform.OS === 'web') {
      gesture.onBegin(() => {
        'worklet';

        runOnJS(setIsDragging)(true);
      });
    } else {
      gesture
        .activeOffsetX([-20, 20])
        .failOffsetY([-10, 10])
        .onStart(() => {
          'worklet';

          runOnJS(setIsDragging)(true);
        });
    }

    return gesture
      .onUpdate((e) => {
        'worklet';

        translateX.value = e.translationX;
      })
      .onEnd((e) => {
        'worklet';

        runOnJS(setIsDragging)(false);
        if (e.translationX > swipeThreshold) {
          runOnJS(animateSwipe)('right');
        } else if (e.translationX < -swipeThreshold) {
          runOnJS(animateSwipe)('left');
        } else {
          translateX.value = withSpring(0, {
            stiffness: 300,
            damping: 28,
            mass: 0.8,
          });
        }
      })
      .onFinalize(() => {
        'worklet';

        runOnJS(setIsDragging)(false);
      });
  }, [animateSwipe, swipeThreshold, translateX]);

  const cardAnimatedStyle = useAnimatedStyle(() => {
    const enterScale = interpolate(
      cardEnterProgress.value,
      [0, 1],
      [0.972, 1],
      Extrapolation.CLAMP
    );
    const hoverScale = isWeb ? 1 + isHovered.value * 0.004 : 1;

    return {
      backgroundColor: activeSelectedResponse
        ? activeSelectedResponse === 'ja-fiz'
          ? COLORS.successSurface
          : COLORS.warningSurface
        : interpolateColor(
            translateX.value,
            [-swipeThreshold, 0, swipeThreshold],
            [COLORS.warningSurface, COLORS.surface, COLORS.successSurface]
          ),
      opacity: cardOpacity.value,
      transform: [
        { translateX: translateX.value },
        {
          translateY: interpolate(
            cardEnterProgress.value,
            [0, 1],
            [10, 0],
            Extrapolation.CLAMP
          ),
        },
        {
          rotate: `${interpolate(
            isWeb ? 0 : translateX.value,
            [-foregroundWidth * 0.5, 0, foregroundWidth * 0.5],
            [-1.2, 0, 1.2],
            Extrapolation.CLAMP
          )}deg`,
        },
        { scale: enterScale * hoverScale },
      ],
    };
  });

  const jaFizStyle = useAnimatedStyle(() => ({
    opacity: activeSelectedResponse
      ? 0
      : interpolate(
          translateX.value,
          [0, swipeThreshold],
          [0, 1],
          Extrapolation.CLAMP
        ),
  }));

  const precisoMelhorarStyle = useAnimatedStyle(() => ({
    opacity: activeSelectedResponse
      ? 0
      : interpolate(
          translateX.value,
          [-swipeThreshold, 0],
          [1, 0],
          Extrapolation.CLAMP
        ),
  }));

  const responseWaveStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      waveProgress.value,
      [0, 0.28, 1],
      [0, 0.34, 0],
      Extrapolation.CLAMP
    ),
    transform: [
      {
        scale: interpolate(
          waveProgress.value,
          [0, 1],
          [0.18, 1],
          Extrapolation.CLAMP
        ),
      },
    ],
  }));

  const hintAnimatedStyle = useAnimatedStyle(() => ({
    opacity: hintOpacity.value,
  }));

  const screenTransitionStyle = useAnimatedStyle(() => ({
    opacity: screenOpacity.value,
    transform: [{ translateX: screenTranslateX.value }],
  }));

  const canUndoResponse = currentIndex > 0 && answeredCount >= currentIndex && !isAnimating && !isUndoSubmitting;

  if (isLoading) {
    return <View style={styles.container} />;
  }

  if (screenError) {
    return (
      <View style={styles.centerState}>
        <Text style={styles.stateTitle}>{t('card.error.title')}</Text>
        <Text style={styles.stateText}>{screenError}</Text>
        <View style={styles.stateActions}>
          <Pressable
            onPress={loadState}
            style={({ pressed }) => [styles.primaryAction, pressed && styles.pressed]}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={t('common.tryAgain')}
          >
            <Text style={styles.primaryActionText}>{t('common.tryAgain')}</Text>
          </Pressable>
          <Pressable
            onPress={() => navigation.navigate('Home')}
            style={({ pressed }) => [styles.secondaryAction, pressed && styles.pressed]}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={t('card.a11y.back')}
          >
            <Text style={styles.secondaryActionText}>{t('common.back')}</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  if (!deck || !currentCard) {
    return (
      <View style={styles.centerState}>
        <Text style={styles.stateTitle}>{t('card.error.titleNotFound')}</Text>
        <Text style={styles.stateText}>{t('card.error.bodyNotFound')}</Text>
        <Pressable
          onPress={() => navigation.navigate('Home')}
          style={({ pressed }) => [styles.primaryAction, pressed && styles.pressed]}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel={t('card.a11y.back')}
        >
          <Text style={styles.primaryActionText}>{t('common.back')}</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <Animated.View
      style={[
        styles.container,
        screenTransitionStyle,
        WEB_APP_FOREGROUND_FRAME,
        screenFrameStyle,
      ]}
    >
      <View style={styles.headerContainer}>
        <View style={styles.headerTopRow}>
          <Pressable
            onPress={handleBackNavigation}
            hitSlop={10}
            style={({ pressed }) => [styles.headerMenuButton, pressed && styles.headerMenuButtonPressed]}
            accessibilityRole="button"
            accessibilityLabel={t('card.a11y.back')}
          >
            <Svg
              accessible={false}
              width={16}
              height={16}
              viewBox="0 0 16 16"
              style={styles.headerMenuChevron}
            >
              <Path
                d="M10.5 3.5 6 8l4.5 4.5"
                fill="none"
                stroke={COLORS.emberGlow}
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          </Pressable>
          <View style={styles.headerTitleBlock}>
            <Text style={styles.deckTitleText}>{deck.title}</Text>
          </View>
        </View>

        <Pressable
          onPress={handleBackNavigation}
          style={({ pressed }) => [styles.progressTrackWrap, pressed && styles.pressed]}
          hitSlop={8}
          testID="card-header-progress-tap-target"
          accessibilityRole="button"
          accessibilityLabel={t('card.a11y.progressLabel', { progress: progressText })}
          accessibilityValue={{ text: progressText }}
          accessibilityHint={t('card.a11y.progressHint')}
        >
          <View style={styles.segmentedProgressContainer}>
            {Array.from({ length: totalCards }).map((_, idx) => (
              <View
                key={idx}
                style={[
                  styles.segment,
                  idx <= currentIndex && styles.segmentActive,
                  idx <= currentIndex && activeSegmentStyle,
                ]}
              />
            ))}
          </View>
        </Pressable>
      </View>

      <View style={[styles.cardStackContainer, cardStackContainerStyle]}> 
        <View testID="card-stack-back-secondary" style={[styles.decorativeCardBack, decorativeCardBackStyle]} />
        <View testID="card-stack-back-primary" style={[styles.decorativeCardFront, decorativeCardFrontStyle]} />
        <GestureDetector gesture={panGesture}>
          <Animated.View
            {...getSharedTransitionProps(`deckCard-${deckId}`)}
            testID="card-gesture-surface"
            style={[
              styles.card,
              cardDeckSurfaceStyle,
              cardStackSurfaceStyle,
              cardAnimatedStyle,
              webCardCursorStyle,
            ]}
            {...Platform.select({
              web: {
                onMouseEnter: () => {
                  isHovered.value = 1;
                },
                onMouseLeave: () => {
                  isHovered.value = 0;
                },
              },
              default: {},
            })}
          >
            {activeSelectedResponse ? (
              <Animated.View
                pointerEvents="none"
                testID={`card-response-wave-${activeSelectedResponse}`}
                style={[
                  styles.responseWave,
                  { left: (selectedResponse?.originX ?? cardContentWidth / 2) - RESPONSE_WAVE_SIZE / 2 },
                  activeSelectedResponse === 'ja-fiz' ? styles.responseWaveConfirm : styles.responseWaveNeedsWork,
                  responseWaveStyle,
                ]}
              />
            ) : null}

            <Animated.View style={[styles.swipeLabel, styles.jaFizLabel, jaFizStyle]}>
              <Text style={[styles.swipeLabelText, styles.swipeLabelTextWarm]}>{t('card.swipe.confirm')}</Text>
            </Animated.View>
            <Animated.View style={[styles.swipeLabel, styles.precisoLabel, precisoMelhorarStyle]}>
              <Text style={[styles.swipeLabelText, styles.swipeLabelTextCool]}>{t('card.swipe.needsWork')}</Text>
            </Animated.View>

            <View key={currentCard.id} style={styles.cardBody}>
              <View style={styles.cardContent}>
                <View style={styles.cardIntroBlock}>
                  <Text
                    onTextLayout={handleAffirmationLayout}
                    testID="card-affirmation"
                    style={[styles.affirmacao, useCompactAffirmation && styles.affirmacaoCompact]}
                  >
                    {currentCard.affirmacao}
                  </Text>
                  <View style={styles.rule} />
                  <Text style={styles.dicaText}>{currentCard.dica}</Text>
                </View>
              </View>
            </View>
          </Animated.View>
        </GestureDetector>
      </View>

      <View style={styles.detachedButtonRow}>
        <Pressable
          style={({ pressed }) => [
            styles.button,
            styles.precisoButton,
            (isUndoSubmitting || isAnimating) && styles.buttonDisabled,
            pressed && !isUndoSubmitting && !isAnimating && styles.pressed,
          ]}
          onPress={() => handleResponse('preciso-melhorar', 0)}
          disabled={isUndoSubmitting || isAnimating}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel={isAnimating || isUndoSubmitting ? undefined : t('card.a11y.needsWorkLabel')}
          accessibilityHint={t('card.a11y.needsWorkHint')}
          accessibilityState={{ disabled: isUndoSubmitting || isAnimating }}
          testID="card-response-needs-work"
        >
          <View style={styles.buttonContent}>
            <Text style={styles.buttonTextSecondary}>{t('card.needsWork')}</Text>
          </View>
        </Pressable>
        <Pressable
          style={({ pressed }) => [
            styles.button,
            styles.jaFizButton,
            (isUndoSubmitting || isAnimating) && styles.buttonDisabled,
            pressed && !isUndoSubmitting && !isAnimating && styles.pressed,
          ]}
          onPress={() => handleResponse('ja-fiz', cardContentWidth)}
          disabled={isUndoSubmitting || isAnimating}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel={isAnimating || isUndoSubmitting ? undefined : t('card.a11y.confirmLabel')}
          accessibilityHint={t('card.a11y.confirmHint')}
          accessibilityState={{ disabled: isUndoSubmitting || isAnimating }}
          testID="card-response-confirm"
        >
          <Text style={styles.buttonTextPrimary}>{t('card.confirm')}</Text>
        </Pressable>
      </View>

      {answeredCount === 0 ? (
        <Animated.View
          style={[styles.firstStepPrompt, hintAnimatedStyle]}
          accessible={false}
          testID="card-response-guidance"
        >
          <Text style={styles.firstStepPromptTitle}>{t('card.hint.title')}</Text>
          <Text style={styles.firstStepPromptBody}>
            <Text style={styles.firstStepPromptBodyStrong}>{t('card.hint.tap')}</Text>
            {Platform.select({
              web: t('card.hint.swipeWeb'),
              default: t('card.hint.swipeNative'),
            })}
          </Text>
        </Animated.View>
      ) : null}

      {canUndoResponse ? (
        <Pressable
          onPress={handleUndoResponse}
          disabled={isUndoSubmitting}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel={t('card.a11y.undoLabel')}
          accessibilityHint={t('card.a11y.undoHint')}
          accessibilityState={{ disabled: isUndoSubmitting, busy: isUndoSubmitting }}
          testID="card-undo-action"
          style={({ pressed }) => [
            styles.undoButton,
            isUndoSubmitting && styles.undoButtonDisabled,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.undoButtonText}>{isUndoSubmitting ? t('card.undoing') : t('card.undo')}</Text>
        </Pressable>
      ) : null}

      {actionError ? (
        <Text
          style={styles.inlineErrorText}
          accessibilityLiveRegion="polite"
          testID="card-inline-error"
        >
          {actionError}
        </Text>
      ) : null}

    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  centerState: {
    flex: 1,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.block,
  },
  stateTitle: {
    fontSize: TYPE_SCALE.section,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.ink,
    marginBottom: SPACING.sm,
    textAlign: 'center',
    fontFamily: FONT_FAMILIES.bold,
  },
  stateText: {
    fontSize: TYPE_SCALE.base,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: SPACING.md,
    fontFamily: FONT_FAMILIES.regular,
  },
  stateActions: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.xl,
  },
  primaryAction: {
    backgroundColor: COLORS.ember,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.inset,
    paddingVertical: SPACING.md,
    minHeight: 48,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.ember,
  },
  primaryActionText: {
    color: COLORS.ink,
    fontSize: TYPE_SCALE.base,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.bold,
  },
  secondaryAction: {
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    paddingHorizontal: SPACING.inset,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.surface,
    minHeight: 48,
    justifyContent: 'center',
  },
  secondaryActionText: {
    color: COLORS.ink,
    fontSize: TYPE_SCALE.base,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.bold,
  },
  headerContainer: {
    paddingHorizontal: 0,
    paddingTop: SPACING.xs,
    paddingBottom: SPACING.xl,
    gap: SPACING.xl,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  headerMenuButton: {
    position: 'absolute',
    left: 0,
    width: 44,
    height: 44,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.ink,
    shadowOpacity: 0.045,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 1,
  },
  headerMenuButtonPressed: {
    opacity: 0.84,
  },
  headerMenuChevron: {
    marginTop: -1,
  },
  headerTitleBlock: {
    maxWidth: '64%',
    alignItems: 'center',
  },
  deckTitleText: {
    ...TITLE_ROLES.screenHeaderTitle,
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: -0.2,
    color: COLORS.ink,
    textAlign: 'center',
  },
  progressTrackWrap: {
    paddingHorizontal: SPACING.xs,
    paddingTop: SPACING.xs,
  },
  pressed: {
    opacity: 0.88,
  },
  segmentedProgressContainer: {
    flexDirection: 'row',
    gap: SPACING.xs,
    height: 8,
    width: '100%',
  },
  cardStackContainer: {
    position: 'relative',
    justifyContent: 'flex-start',
    width: '100%',
  },
  decorativeCardBack: {
    position: 'absolute',
    top: 0,
    right: SPACING.sm,
    left: SPACING.sm,
    bottom: SPACING.sm,
    backgroundColor: COLORS.paperBurn,
    borderRadius: RADII.xl,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    opacity: 0.68,
    transform: [{ translateY: -2 }],
    pointerEvents: 'none',
    zIndex: 1,
  },
  decorativeCardFront: {
    position: 'absolute',
    top: 0,
    right: SPACING.xxs,
    left: SPACING.xxs,
    bottom: SPACING.xxs,
    backgroundColor: COLORS.canvas,
    borderRadius: RADII.xl,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    opacity: 0.84,
    transform: [{ translateY: -1 }],
    pointerEvents: 'none',
    zIndex: 2,
  },
  segment: {
    flex: 1,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.singed,
    opacity: 0.68,
  },
  segmentActive: {
    backgroundColor: COLORS.ember,
    opacity: 1,
  },
  card: {
    marginTop: 0,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.hairline,
    zIndex: 3,
    shadowColor: COLORS.ink,
    shadowOpacity: 0.035,
    shadowRadius: 12,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    elevation: 1,
  },
  cardBody: {
    flex: 1,
    zIndex: 1,
  },
  responseWave: {
    position: 'absolute',
    bottom: -170,
    width: RESPONSE_WAVE_SIZE,
    height: RESPONSE_WAVE_SIZE,
    borderRadius: RESPONSE_WAVE_SIZE / 2,
    zIndex: 0,
  },
  responseWaveConfirm: {
    backgroundColor: COLORS.successSurface,
  },
  responseWaveNeedsWork: {
    backgroundColor: COLORS.warningSurface,
  },
  cardContent: {
    flex: 1,
    paddingTop: SPACING.xxl,
    paddingHorizontal: SPACING.xxl,
    paddingBottom: SPACING.xxl,
    justifyContent: 'flex-start',
    gap: SPACING.sm,
  },
  swipeLabel: {
    position: 'absolute',
    bottom: SPACING.lg,
    zIndex: 10,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  jaFizLabel: {
    left: SPACING.xl,
    backgroundColor: COLORS.surface,
    borderColor: COLORS.ember,
  },
  precisoLabel: {
    right: SPACING.xl,
    backgroundColor: COLORS.surface,
    borderColor: COLORS.warningFill,
  },
  swipeLabelText: {
    fontSize: TYPE_SCALE.base,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.ink,
    fontFamily: FONT_FAMILIES.bold,
    letterSpacing: 1,
  },
  swipeLabelTextWarm: {
    color: COLORS.ink,
  },
  swipeLabelTextCool: {
    color: COLORS.ink,
  },
  cardIntroBlock: {
    zIndex: 1,
    gap: 0,
    paddingTop: 40,
  },
  affirmacao: {
    ...TITLE_ROLES.promptTitle,
    fontSize: 28,
    lineHeight: 37,
    paddingBottom: SPACING.md,
    textAlign: 'left',
    width: '100%',
    flexShrink: 1,
  },
  affirmacaoCompact: {
    ...TITLE_ROLES.promptTitleCompact,
  },
  rule: {
    height: 1,
    backgroundColor: COLORS.hairline,
  },
  dicaText: {
    fontSize: 15,
    color: COLORS.textMuted,
    lineHeight: 24,
    fontFamily: FONT_FAMILIES.regular,
    width: '100%',
    flexShrink: 1,
    paddingTop: SPACING.md,
  },
  detachedButtonRow: {
    flexDirection: 'row',
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.sm,
    gap: SPACING.md,
  },
  firstStepPrompt: {
    alignSelf: 'stretch',
    alignItems: 'center',
    gap: 4,
    paddingTop: 30,
    paddingBottom: SPACING.xs,
    paddingHorizontal: 4,
  },
  firstStepPromptTitle: {
    fontSize: TYPE_SCALE.sm,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.ink,
    fontFamily: FONT_FAMILIES.bold,
    letterSpacing: 0.2,
    textAlign: 'center',
  },
  firstStepPromptBody: {
    width: '100%',
    fontSize: TYPE_SCALE.sm,
    lineHeight: 20,
    color: COLORS.textSecondary,
    textAlign: 'center',
    fontFamily: FONT_FAMILIES.regular,
    letterSpacing: 0.1,
  },
  firstStepPromptBodyStrong: {
    color: COLORS.ink,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.bold,
  },
  button: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 64,
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.md,
    borderRadius: RADII.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  precisoButton: {
    backgroundColor: COLORS.warningSurface,
    borderColor: COLORS.warningFill,
    borderWidth: 1,
  },
  jaFizButton: {
    backgroundColor: COLORS.successSurface,
    borderColor: COLORS.ember,
    borderWidth: 1,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    maxWidth: '100%',
  },
  buttonTextPrimary: {
    fontSize: 15,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.ink,
    fontFamily: FONT_FAMILIES.semibold,
    flexShrink: 1,
    textAlign: 'center',
  },
  buttonTextSecondary: {
    fontSize: 15,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.ink,
    fontFamily: FONT_FAMILIES.semibold,
    flexShrink: 1,
    textAlign: 'center',
  },
  buttonDisabled: {
    opacity: 0.56,
  },
  undoButton: {
    alignSelf: 'center',
    minHeight: 44,
    marginTop: SPACING.xs,
    paddingHorizontal: SPACING.inset,
    paddingVertical: SPACING.xs,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    backgroundColor: COLORS.paperBurn,
    alignItems: 'center',
    justifyContent: 'center',
  },
  undoButtonDisabled: {
    opacity: 0.62,
  },
  undoButtonText: {
    fontSize: TYPE_SCALE.body,
    fontWeight: FONT_WEIGHT.medium,
    color: COLORS.textSecondary,
    fontFamily: FONT_FAMILIES.medium,
    letterSpacing: 0.3,
    textAlign: 'center',
  },
  inlineErrorText: {
    marginTop: SPACING.sm,
    paddingHorizontal: SPACING.block,
    fontSize: TYPE_SCALE.sm,
    lineHeight: 18,
    textAlign: 'center',
    color: COLORS.warningFill,
    fontFamily: FONT_FAMILIES.semibold,
  },
});
