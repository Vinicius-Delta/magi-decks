import React, { useContext, useEffect, useRef, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, Platform, useWindowDimensions } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  withDelay,
} from 'react-native-reanimated';
import { useFocusEffect } from '@react-navigation/native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import type { OnboardingScreenProps } from '../navigation/types';
import { useLocale } from '../i18n/LocaleContext';
import { useLockedCompactTitle } from '../hooks/useLockedCompactTitle';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';
import { markOnboardingSeen } from '../storage/onboardingStorage';
import { useAnalytics } from '../analytics';
import { AppButton, DiagnosticPromptCard, ReliefTone, SegmentedProgress, StackedPaperCard } from '../components/ui';
import { DECK_THEMES, type DeckThemeId } from '../theme/deckThemes';
import {
  COLORS,
  FONT_FAMILIES,
  FONT_WEIGHT,
  RADII,
  SPACING,
  TITLE_ROLES,
  TYPE_SCALE,
  ZERO_INSETS,
} from '../theme/tokens';
import { WEB_APP_CONTENT_MAX_WIDTH, WEB_APP_FOREGROUND_FRAME, getScreenFrameStyle } from '../theme/layout';

const BREATH_EASE = Easing.bezier(0.16, 1, 0.3, 1);
const BREATH_EXIT_EASE = Easing.bezier(0.32, 0, 0.67, 0);

type OnboardingStep = {
  title: string;
  body: string;
  points?: string[];
};


/** Each tutorial step takes the color of one deck, in deck order. */
const STEP_DECK_IDS: readonly DeckThemeId[] = ['curriculo', 'portfolio', 'linkedin'];
const STEP_DECK_COLORS = STEP_DECK_IDS.map((id) => DECK_THEMES[id].surface);

export function OnboardingScreen({ navigation, route }: OnboardingScreenProps) {
  const insets = useContext(SafeAreaInsetsContext) ?? ZERO_INSETS;
  const { t } = useLocale();
  const { track } = useAnalytics();
  const isWeb = Platform.OS === 'web';
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const foregroundWidth = isWeb ? Math.min(windowWidth, WEB_APP_CONTENT_MAX_WIDTH) : windowWidth;
  const steps: OnboardingStep[] = React.useMemo(() => [
    {
      title: t('onboarding.step1.title'),
      body: t('onboarding.step1.body'),
    },
    {
      title: t('onboarding.step2.title'),
      body: t('onboarding.step2.body'),
      points: [
        t('onboarding.step2.point1'),
        t('onboarding.step2.point2'),
      ],
    },
    {
      title: t('onboarding.step3.title'),
      body: t('onboarding.step3.body'),
    },
  ], [t]);
  const [stepIndex, setStepIndex] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const isReducedMotion = useReducedMotionPreference() === true;
  const [isAnimatingStep, setIsAnimatingStep] = useState(false);
  const [isReverseSwipeHintVisible, setIsReverseSwipeHintVisible] = useState(false);
  const mode = route.params?.mode ?? 'first-run';
  const step = steps[stepIndex];
  const totalSteps = steps.length;
  const isReviewMode = mode === 'review';
  const { useCompactTitle, handleTextLayout } = useLockedCompactTitle(stepIndex);
  const stepDeckId = STEP_DECK_IDS[stepIndex % STEP_DECK_IDS.length];
  const stepTheme = DECK_THEMES[stepDeckId];
  const completeFirstRunTransition = React.useCallback(() => {
    navigation.replace('Home', { entry: 'onboarding-first-run' });
  }, [navigation]);

  const canGoBack = stepIndex > 0;
  const isLastStep = stepIndex === steps.length - 1;
  const primaryButtonLabel = isLastStep
    ? isReviewMode
      ? t('onboarding.returnToReview')
      : t('onboarding.open')
    : t('onboarding.next');
  const primaryButtonAccessibilityLabel = primaryButtonLabel;
  const secondaryButtonLabel = canGoBack ? t('onboarding.back') : t('onboarding.skip');
  const cardStackHeight = Math.max(360, Math.min(480, Math.round(windowHeight * 0.6)));
  const swipeThreshold = Math.round(foregroundWidth * 0.3);
  const screenOpacity = useSharedValue(1);
  const screenTranslateX = useSharedValue(0);
  const screenTranslateY = useSharedValue(0);
  const screenScale = useSharedValue(1);
  const firstScreenEnterProgress = useSharedValue(1);
  const reverseSwipeHintOpacity = useSharedValue(0);
  const cardOpacity = useSharedValue(1);
  const cardTranslateX = useSharedValue(0);
  const cardTranslateY = useSharedValue(0);
  const cardScale = useSharedValue(1);
  const swipeTranslateX = useSharedValue(0);
  const reverseSwipeHintTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reverseSwipeHintFadeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearReverseSwipeHintTimers = React.useCallback(() => {
    if (reverseSwipeHintTimerRef.current) {
      clearTimeout(reverseSwipeHintTimerRef.current);
      reverseSwipeHintTimerRef.current = null;
    }
    if (reverseSwipeHintFadeTimerRef.current) {
      clearTimeout(reverseSwipeHintFadeTimerRef.current);
      reverseSwipeHintFadeTimerRef.current = null;
    }
  }, []);

  useEffect(() => () => {
    clearReverseSwipeHintTimers();
  }, [clearReverseSwipeHintTimers]);

  useFocusEffect(
    React.useCallback(() => {
      if (isReducedMotion) {
        screenOpacity.value = 1;
        screenTranslateX.value = 0;
        screenTranslateY.value = 0;
        screenScale.value = 1;
        firstScreenEnterProgress.value = 1;
        cardOpacity.value = 1;
        cardTranslateX.value = 0;
        cardTranslateY.value = 0;
        cardScale.value = 1;
        return;
      }

      screenOpacity.value = 0;
      screenScale.value = 1;
      firstScreenEnterProgress.value = mode === 'review' ? 1 : 0;
      cardOpacity.value = 1;
      cardTranslateX.value = 0;
      cardTranslateY.value = 0;
      cardScale.value = 1;
      if (mode === 'review') {
        screenTranslateX.value = 18;
        screenTranslateY.value = 0;
      } else {
        screenTranslateX.value = 0;
        screenTranslateY.value = 12;
      }

      const delay = mode === 'review' ? 120 : 0;

      screenOpacity.value = withDelay(
        delay,
        withTiming(1, {
          duration: mode === 'review' ? 460 : 620,
          easing: BREATH_EASE,
        })
      );
      screenTranslateX.value = withDelay(
        delay,
        withTiming(0, {
          duration: mode === 'review' ? 500 : 660,
          easing: BREATH_EASE,
        })
      );
      screenTranslateY.value = withDelay(
        delay,
        withTiming(0, {
          duration: mode === 'review' ? 500 : 660,
          easing: BREATH_EASE,
        })
      );
      if (mode !== 'review') {
        firstScreenEnterProgress.value = withDelay(
          120,
          withTiming(1, {
            duration: 620,
            easing: BREATH_EASE,
          })
        );
      }
    }, [
      cardOpacity,
      cardScale,
      cardTranslateX,
      cardTranslateY,
      firstScreenEnterProgress,
      isReducedMotion,
      mode,
      screenOpacity,
      screenScale,
      screenTranslateX,
      screenTranslateY,
    ])
  );

  const changeStepAndFadeIn = React.useCallback((nextIdx: number) => {
    cardTranslateX.value = 0;
    cardOpacity.value = 0;
    setStepIndex(nextIdx);
    setTimeout(() => {
      cardOpacity.value = withTiming(1, {
        duration: 160,
        easing: Easing.out(Easing.quad),
      }, (finished) => {
        if (finished) {
          runOnJS(setIsAnimatingStep)(false);
        }
      });
    }, 16);
  }, [cardOpacity, cardTranslateX]);

  const animateStepChange = React.useCallback((nextIndex: number) => {
    if (nextIndex === stepIndex) {
      return;
    }
    if (isAnimatingStep || isSaving) {
      return;
    }
    setIsAnimatingStep(true);
    if (isReducedMotion) {
      setStepIndex(nextIndex);
      setIsAnimatingStep(false);
      return;
    }

    const isNext = nextIndex > stepIndex;

    if (isNext) {
      // Next (Confirm) animation - fly out to right, fade in new card at 0
      const flyX = foregroundWidth * 1.4;
      swipeTranslateX.value = 0;
      cardTranslateX.value = withTiming(flyX, {
        duration: 180,
        easing: Easing.bezier(0.4, 0, 1, 1),
      });
      cardOpacity.value = withTiming(
        0,
        { duration: 150, easing: Easing.out(Easing.quad) },
        (finished) => {
          if (finished) {
            runOnJS(changeStepAndFadeIn)(nextIndex);
          }
        }
      );
    } else {
      // Back (Go back) animation - slide in previous card from left offset
      const undoOffset = -Math.min(foregroundWidth * 0.18, 72);
      swipeTranslateX.value = 0;
      cardTranslateX.value = undoOffset;
      cardOpacity.value = 0;
      setStepIndex(nextIndex);

      setTimeout(() => {
        cardTranslateX.value = withTiming(0, {
          duration: 220,
          easing: Easing.bezier(0.22, 1, 0.36, 1),
        });
        cardOpacity.value = withTiming(1, {
          duration: 200,
          easing: Easing.out(Easing.quad),
        }, (finished) => {
          if (finished) {
            runOnJS(setIsAnimatingStep)(false);
          }
        });
      }, 16);
    }
  }, [cardOpacity, cardTranslateX, changeStepAndFadeIn, foregroundWidth, isAnimatingStep, isReducedMotion, isSaving, stepIndex, swipeTranslateX]);

  const showReverseSwipeHint = React.useCallback(() => {
    clearReverseSwipeHintTimers();
    setIsReverseSwipeHintVisible(true);

    if (isReducedMotion) {
      reverseSwipeHintOpacity.value = 0.35;
      reverseSwipeHintTimerRef.current = setTimeout(() => {
        setIsReverseSwipeHintVisible(false);
      }, 2500);
      return;
    }

    reverseSwipeHintOpacity.value = 0;
    reverseSwipeHintOpacity.value = withTiming(0.35, {
      duration: 180,
      easing: Easing.out(Easing.quad),
    });

    reverseSwipeHintFadeTimerRef.current = setTimeout(() => {
      reverseSwipeHintOpacity.value = withTiming(0, {
        duration: 180,
        easing: Easing.out(Easing.quad),
      });
    }, 2320);

    reverseSwipeHintTimerRef.current = setTimeout(() => {
      setIsReverseSwipeHintVisible(false);
    }, 2500);
  }, [clearReverseSwipeHintTimers, isReducedMotion, reverseSwipeHintOpacity]);

  const completeOnboarding = React.useCallback(async () => {
    let shouldReleaseSaving = true;

    setSaveError(null);
    setIsSaving(true);
    try {
      await markOnboardingSeen();
      track('onboarding_completed', { mode });
      if (mode === 'review') {
        navigation.goBack();
      } else {
        if (isReducedMotion) {
          navigation.replace('Home', { entry: 'onboarding-first-run' });
          return;
        }

        shouldReleaseSaving = false;
        cardTranslateY.value = withTiming(-16, {
          duration: 520,
          easing: BREATH_EASE,
        });
        cardScale.value = withTiming(0.982, {
          duration: 520,
          easing: BREATH_EASE,
        });
        cardOpacity.value = withTiming(0, {
          duration: 460,
          easing: BREATH_EXIT_EASE,
        });
        screenTranslateY.value = withTiming(-8, {
          duration: 520,
          easing: BREATH_EASE,
        });
        screenScale.value = withTiming(0.995, {
          duration: 520,
          easing: BREATH_EASE,
        });
        screenOpacity.value = withTiming(0, {
          duration: 480,
          easing: BREATH_EXIT_EASE,
        }, (finished) => {
          if (finished) {
            runOnJS(completeFirstRunTransition)();
          } else {
            runOnJS(setIsSaving)(false);
          }
        });
        return;
      }
    } catch (error) {
      console.error('Failed to complete onboarding:', error);
      setSaveError(t('onboarding.error.save'));
    } finally {
      if (shouldReleaseSaving) {
        setIsSaving(false);
      }
    }
  }, [
    cardOpacity,
    cardScale,
    cardTranslateY,
    completeFirstRunTransition,
    isReducedMotion,
    mode,
    navigation,
    screenOpacity,
    screenScale,
    screenTranslateY,
    setIsSaving,
    track,
  ]);

  const handleNext = React.useCallback(() => {
    if (!isLastStep) {
      animateStepChange(stepIndex + 1);
      return;
    }

    void completeOnboarding();
  }, [animateStepChange, completeOnboarding, isLastStep, stepIndex]);

  const handleSkip = React.useCallback(() => {
    void completeOnboarding();
  }, [completeOnboarding]);

  const handleSwipeDirection = React.useCallback((direction: 'left' | 'right') => {
    if (direction === 'right') {
      if (isLastStep) {
        void handleNext();
      } else {
        animateStepChange(stepIndex + 1);
      }
      return;
    }

    if (canGoBack) {
      animateStepChange(Math.max(0, stepIndex - 1));
    }
  }, [animateStepChange, canGoBack, handleNext, isLastStep, stepIndex]);

  const panGesture = Gesture.Pan()
    .activeOffsetX([-20, 20])
    .failOffsetY([-10, 10])
    .onUpdate((e) => {
      'worklet';

      swipeTranslateX.value = e.translationX;
    })
    .onEnd((e) => {
      'worklet';

      const nextDisabled = isAnimatingStep || isSaving;
      const prevDisabled = !canGoBack || isAnimatingStep || isSaving;
      if (e.translationX > swipeThreshold && !nextDisabled) {
        runOnJS(handleSwipeDirection)('right');
      } else if (e.translationX < -swipeThreshold && !prevDisabled) {
        runOnJS(handleSwipeDirection)('left');
      } else if (e.translationX < -swipeThreshold && !canGoBack && !isAnimatingStep && !isSaving) {
        runOnJS(showReverseSwipeHint)();
      }
      swipeTranslateX.value = withSpring(0, {
        stiffness: 300,
        damping: 28,
        mass: 0.8,
      });
    });

  const screenTransitionStyle = useAnimatedStyle(() => ({
    opacity: screenOpacity.value,
    transform: [
      { translateX: screenTranslateX.value },
      { translateY: screenTranslateY.value },
      { scale: screenScale.value },
    ],
  }));

  const cardTransitionStyle = useAnimatedStyle(() => ({
    opacity: cardOpacity.value,
    transform: [
      { translateX: cardTranslateX.value + swipeTranslateX.value },
      { translateY: cardTranslateY.value },
      { scale: cardScale.value },
    ],
  }));

  const firstScreenHeaderStyle = useAnimatedStyle(() => ({
    opacity: firstScreenEnterProgress.value,
    transform: [
      {
        translateY: interpolate(
          firstScreenEnterProgress.value,
          [0, 1],
          [8, 0],
          Extrapolation.CLAMP
        ),
      },
    ],
  }));

  const firstScreenStackStyle = useAnimatedStyle(() => ({
    opacity: interpolate(firstScreenEnterProgress.value, [0, 1], [0, 1], Extrapolation.CLAMP),
    transform: [
      {
        translateY: interpolate(
          firstScreenEnterProgress.value,
          [0, 1],
          [18, 0],
          Extrapolation.CLAMP
        ),
      },
      {
        scale: interpolate(
          firstScreenEnterProgress.value,
          [0, 1],
          [0.985, 1],
          Extrapolation.CLAMP
        ),
      },
    ],
  }));

  const firstScreenBackLayerStyle = useAnimatedStyle(() => ({
    opacity: interpolate(firstScreenEnterProgress.value, [0, 1], [0, 0.68], Extrapolation.CLAMP),
    transform: [
      {
        translateY: interpolate(
          firstScreenEnterProgress.value,
          [0, 1],
          [8, 0],
          Extrapolation.CLAMP
        ),
      },
      {
        scale: interpolate(
          firstScreenEnterProgress.value,
          [0, 1],
          [0.975, 1],
          Extrapolation.CLAMP
        ),
      },
    ],
  }));

  const firstScreenFrontLayerStyle = useAnimatedStyle(() => ({
    opacity: interpolate(firstScreenEnterProgress.value, [0, 1], [0, 0.84], Extrapolation.CLAMP),
    transform: [
      {
        translateY: interpolate(
          firstScreenEnterProgress.value,
          [0, 1],
          [4, 0],
          Extrapolation.CLAMP
        ),
      },
      {
        scale: interpolate(
          firstScreenEnterProgress.value,
          [0, 1],
          [0.99, 1],
          Extrapolation.CLAMP
        ),
      },
    ],
  }));

  const firstScreenActionsStyle = useAnimatedStyle(() => ({
    opacity: firstScreenEnterProgress.value,
    transform: [
      {
        translateY: interpolate(
          firstScreenEnterProgress.value,
          [0, 1],
          [12, 0],
          Extrapolation.CLAMP
        ),
      },
    ],
  }));

  const nextLabelStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      swipeTranslateX.value,
      [0, swipeThreshold],
      [0, 1],
      Extrapolation.CLAMP
    ),
  }));

  const backLabelStyle = useAnimatedStyle(() => ({
    opacity: canGoBack
      ? interpolate(
        swipeTranslateX.value,
        [-swipeThreshold, 0],
        [1, 0],
        Extrapolation.CLAMP
      )
      : 0,
  }));

  const reverseSwipeHintStyle = useAnimatedStyle(() => ({
    opacity: reverseSwipeHintOpacity.value,
  }));

  return (
    <Animated.View style={[styles.screen, screenTransitionStyle]}>
      <View style={[styles.content, WEB_APP_FOREGROUND_FRAME, getScreenFrameStyle(insets)]}>
        <Animated.View style={[styles.headerContainer, firstScreenHeaderStyle]}>
          <Text style={styles.kicker}>{t('onboarding.kicker')}</Text>
          <View style={styles.progressTrackWrap}>
            <SegmentedProgress
              activeCount={stepIndex + 1}
              count={totalSteps}
              inactiveSegmentStyle={styles.progressPending}
              segmentColors={STEP_DECK_COLORS}
              segmentTestID="onboarding-progress-segment"
              testID="onboarding-progress-bar"
            />
          </View>
        </Animated.View>

        <Animated.View style={firstScreenStackStyle}>
          <StackedPaperCard
            backPrimaryStyle={firstScreenFrontLayerStyle}
            backSecondaryStyle={firstScreenBackLayerStyle}
            containerStyle={[styles.cardStackContainer, { height: cardStackHeight }]}
            frontSurfaceStyle={{
              minHeight: cardStackHeight,
              maxHeight: cardStackHeight,
              backgroundColor: stepTheme.surface,
            }}
            renderForeground={(stackedSurfaceStyle) => (
              <GestureDetector gesture={panGesture}>
                <Animated.View testID="onboarding-swipe-surface" style={[stackedSurfaceStyle, cardTransitionStyle]}>
                  <ReliefTone
                    color={stepTheme.surfaceMuted}
                    highlightColor={stepDeckId === 'linkedin' ? COLORS.highlightOnBlue : undefined}
                    radius={RADII.prompt}
                  />
                  <Animated.View style={[styles.swipeLabel, styles.backLabel, backLabelStyle]}>
                    <Text style={styles.swipeLabelText}>{t('onboarding.swipe.back')}</Text>
                  </Animated.View>
                  <Animated.View style={[styles.swipeLabel, styles.nextLabel, nextLabelStyle]}>
                    <Text style={styles.swipeLabelText}>
                      {isReviewMode && isLastStep
                        ? t('onboarding.swipe.returnToReview')
                        : isLastStep
                          ? t('onboarding.swipe.open')
                          : t('onboarding.swipe.next')}
                    </Text>
                  </Animated.View>
                  <View style={styles.cardBody}>
                    {isReverseSwipeHintVisible ? (
                      <Animated.Text
                        pointerEvents="none"
                        style={[styles.reverseSwipeHint, { color: stepTheme.title }, reverseSwipeHintStyle]}
                        testID="onboarding-reverse-swipe-hint"
                      >
                        {t('onboarding.reverseSwipeHint')}
                      </Animated.Text>
                    ) : null}
                    <ScrollView
                      style={styles.cardContent}
                      showsVerticalScrollIndicator={false}
                      nestedScrollEnabled
                    >
                      <DiagnosticPromptCard
                        body={step.body}
                        bodyStyle={[styles.body, { color: stepTheme.onSurface }]}
                        ruleStyle={{ backgroundColor: stepTheme.border }}
                        contentStyle={styles.cardIntroBlock}
                        title={step.title}
                        titleStyle={[styles.title, useCompactTitle && styles.titleCompact, { color: stepTheme.title }]}
                        titleTestID="onboarding-step-title"
                        onTitleTextLayout={handleTextLayout}
                      >
                        {step.points ? (
                          <View style={styles.points}>
                            {stepIndex === 1 ? (
                              <View style={styles.pointPairRow}>
                                {step.points.slice(0, 2).map((point, index) => (
                                  <View
                                    key={point}
                                    style={[
                                      styles.pointPairCard,
                                      index === 0 ? styles.pointPairCardNeedsWork : styles.pointPairCardConfirm,
                                    ]}
                                  >
                                    <Text style={styles.pointText}>
                                      <Text style={styles.pointTextLabel}>{point.split('\n')[0]}</Text>
                                      {point.includes('\n') ? (
                                        <>
                                          {'\n'}
                                          {point.split('\n').slice(1).join('\n').trim()}
                                        </>
                                      ) : null}
                                    </Text>
                                  </View>
                                ))}
                              </View>
                            ) : (
                              step.points.map((point, index) => (
                                <View key={point} style={styles.pointRow}>
                                  {index < 2 ? <View style={[styles.pointMarker, { backgroundColor: stepTheme.title }]} /> : <View style={styles.pointMarkerSpacer} />}
                                  <Text style={[styles.pointText, { color: stepTheme.title }]}>{point}</Text>
                                </View>
                              ))
                            )}
                          </View>
                        ) : null}
                      </DiagnosticPromptCard>
                    </ScrollView>
                  </View>
                </Animated.View>
              </GestureDetector>
            )}
          />
        </Animated.View>

        <Animated.View style={[styles.detachedButtonRow, firstScreenActionsStyle]}>
          <AppButton
            onPress={canGoBack ? () => animateStepChange(Math.max(0, stepIndex - 1)) : handleSkip}
            disabled={isSaving || isAnimatingStep}
            accessibilityLabel={secondaryButtonLabel}
            label={secondaryButtonLabel}
            testID="onboarding-secondary-action"
            style={styles.button}
            variant="secondary"
          />
          <AppButton
            onPress={handleNext}
            disabled={isSaving || isAnimatingStep}
            accessibilityLabel={primaryButtonAccessibilityLabel}
            label={isSaving
              ? isReviewMode
                ? t('onboarding.returning')
                : t('onboarding.opening')
              : primaryButtonLabel}
            testID="onboarding-primary-action"
            style={styles.button}
            deckId={stepDeckId}
            variant="deck"
          />
        </Animated.View>
        {saveError ? <Text style={styles.errorText}>{saveError}</Text> : null}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  content: {
    flex: 1,
  },
  headerContainer: {
    paddingTop: SPACING.xs,
    paddingBottom: SPACING.xl,
    gap: SPACING.xl,
  },
  kicker: {
    color: COLORS.ink,
    fontSize: 15,
    fontWeight: FONT_WEIGHT.semibold,
    fontFamily: FONT_FAMILIES.semibold,
    letterSpacing: -0.2,
    textAlign: 'center',
  },
  progressTrackWrap: {
    paddingHorizontal: SPACING.xs,
    paddingTop: SPACING.xs,
  },
  segmentedProgressContainer: {
    flexDirection: 'row',
    gap: SPACING.xs,
    height: 8,
    width: '100%',
  },
  segment: {
    flex: 1,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.singed,
    opacity: 0.68,
  },
  segmentActive: {
    backgroundColor: COLORS.ink,
    opacity: 1,
  },
  progressPending: {
    backgroundColor: COLORS.buttonFill,
    borderWidth: 0,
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
  swipeLabel: {
    position: 'absolute',
    bottom: SPACING.lg,
    zIndex: 10,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderRadius: RADII.lg,
    borderWidth: 2.5,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.canvas,
  },
  backLabel: {
    right: SPACING.xl,
  },
  nextLabel: {
    left: SPACING.xl,
  },
  swipeLabelText: {
    fontSize: TYPE_SCALE.base,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.ink,
    fontFamily: FONT_FAMILIES.bold,
    letterSpacing: 1,
  },
  cardBody: {
    flex: 1,
    overflow: 'hidden',
  },
  reverseSwipeHint: {
    position: 'absolute',
    right: SPACING.xxl,
    bottom: SPACING.xxl,
    left: SPACING.xxl,
    color: COLORS.ink,
    fontSize: TYPE_SCALE.base,
    lineHeight: 22,
    fontFamily: FONT_FAMILIES.semibold,
    fontWeight: FONT_WEIGHT.semibold,
    letterSpacing: 0.2,
    textAlign: 'right',
    zIndex: 0,
  },
  cardContent: {
    paddingTop: SPACING.xxl,
    paddingHorizontal: SPACING.xxl,
    paddingBottom: SPACING.xxl,
    zIndex: 1,
  },
  cardIntroBlock: {
    zIndex: 1,
    gap: 0,
    paddingTop: 0,
  },
  title: {
    ...TITLE_ROLES.promptTitle,
    fontSize: 28,
    lineHeight: 37,
    marginTop: 0,
    paddingTop: SPACING.xs,
    paddingBottom: SPACING.md,
    textAlign: 'left',
    width: '100%',
    flexShrink: 1,
  },
  titleCompact: {
    ...TITLE_ROLES.promptTitleCompact,
  },
  rule: {
    height: 1,
    backgroundColor: COLORS.hairline,
  },
  body: {
    color: COLORS.textMuted,
    fontSize: 15,
    lineHeight: 24,
    fontWeight: FONT_WEIGHT.regular,
    fontFamily: FONT_FAMILIES.regular,
    width: '100%',
    flexShrink: 1,
    paddingTop: SPACING.md,
  },
  points: {
    gap: SPACING.md,
    paddingTop: SPACING.md,
  },
  pointPairRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  pointPairCard: {
    flex: 1,
    minWidth: 0,
    gap: SPACING.sm,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    borderRadius: RADII.lg,
    borderWidth: 1.4,
    borderColor: COLORS.ink,
  },
  pointPairCardNeedsWork: {
    backgroundColor: COLORS.buttonFill,
  },
  pointPairCardConfirm: {
    backgroundColor: COLORS.canvas,
  },
  pointRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  pointMarker: {
    width: 10,
    height: 10,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.ink,
    marginTop: 6,
    flexShrink: 0,
  },
  pointMarkerSpacer: {
    width: 10,
    flexShrink: 0,
  },
  pointText: {
    color: COLORS.ink,
    fontSize: TYPE_SCALE.body,
    lineHeight: 22,
    fontWeight: FONT_WEIGHT.regular,
    fontFamily: FONT_FAMILIES.regular,
  },
  pointTextLabel: {
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.bold,
  },
  detachedButtonRow: {
    flexDirection: 'row',
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.sm,
    gap: SPACING.md,
  },
  button: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 64,
    paddingVertical: SPACING.lg,
  },
  secondaryButton: {
    backgroundColor: COLORS.canvas,
    borderColor: COLORS.hairline,
  },
  secondaryButtonText: {
    color: COLORS.ink,
    fontSize: 15,
    fontWeight: FONT_WEIGHT.semibold,
    fontFamily: FONT_FAMILIES.semibold,
    textAlign: 'center',
  },
  primaryButton: {
    backgroundColor: COLORS.buttonFill,
    borderColor: COLORS.ink,
  },
  primaryButtonText: {
    color: COLORS.ink,
    fontSize: 15,
    fontWeight: FONT_WEIGHT.semibold,
    fontFamily: FONT_FAMILIES.semibold,
    textAlign: 'center',
  },
  buttonPressed: {
    opacity: 0.88,
  },
  buttonDisabled: {
    opacity: 0.45,
  },
  errorText: {
    marginTop: SPACING.sm,
    paddingHorizontal: SPACING.block,
    fontSize: TYPE_SCALE.sm,
    lineHeight: 18,
    textAlign: 'center',
    color: COLORS.warningFill,
    fontFamily: FONT_FAMILIES.semibold,
  },
});
