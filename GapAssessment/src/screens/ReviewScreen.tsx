import React, { useEffect, useState, useCallback, useContext, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  FlatList,
  BackHandler,
  Platform,
  type ListRenderItemInfo,
} from 'react-native';
import { useRef } from 'react';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  interpolate,
  Extrapolation,
  Easing,
} from 'react-native-reanimated';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import type { ReviewScreenProps } from '../navigation/types';
import { getDeckById } from '../data/decks';
import { useLocale } from '../i18n/LocaleContext';
import type { Card, CardAnswer } from '../types';
import { loadDeckState, markDeckCompleted, archiveResult } from '../storage/deckStorage';
import { recordCompletion } from '../storage/metricsStorage';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';
import { ReviewChecklistAccordionItem } from '../components/review/ReviewChecklistAccordionItem';
import { triggerSonicFeedback } from '../utils/sonicFeedback';
import { WEB_APP_FOREGROUND_FRAME, getScreenFrameStyle } from '../theme/layout';
import { COLORS, FONT_FAMILIES, FONT_WEIGHT, RADII, SPACING, TITLE_ROLES, TYPE_SCALE, ZERO_INSETS, withAlpha } from '../theme/tokens';

interface FlaggedCard extends Card {
  answer: CardAnswer;
}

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

const REVIEW_EASE = Easing.bezier(0.22, 1, 0.36, 1);
const REVIEW_ENTER_MS = 220;
const REVIEW_EXIT_MS = 160;
const REVIEW_HEADER_LEAD_MS = 110;
const REVIEW_CARD_STAGGER_MS = 70;
const REVIEW_AUTO_EXPAND_DELAY_MS = 200;
const REVIEW_FOCUS_DELAY_MS = 40;
const RETAKE_FOOTER_RESERVED_SPACE = 90;

function StaggerItem({
  index,
  children,
  isReducedMotion,
}: {
  index: number;
  children: React.ReactNode;
  isReducedMotion: boolean;
}) {
  const itemProgress = useSharedValue(isReducedMotion ? 1 : 0);

  useEffect(() => {
    if (isReducedMotion) {
      itemProgress.value = 1;
      return;
    }

    itemProgress.value = 0;
    itemProgress.value = withDelay(
      index * REVIEW_CARD_STAGGER_MS,
      withTiming(1, {
        duration: REVIEW_ENTER_MS,
        easing: REVIEW_EASE,
      })
    );
  }, [index, isReducedMotion, itemProgress]);

  const style = useAnimatedStyle(() => ({
    opacity: interpolate(itemProgress.value, [0, 0.55, 1], [0, 0.18, 1], Extrapolation.CLAMP),
    transform: [
      {
        translateY: interpolate(itemProgress.value, [0, 1], [18, 0], Extrapolation.CLAMP),
      },
      {
        scale: interpolate(itemProgress.value, [0, 1], [0.988, 1], Extrapolation.CLAMP),
      },
    ],
  }));
  return (
    <Animated.View style={[styles.staggerItem, style]}>
      {children}
    </Animated.View>
  );
}

function CompletedDeckPanel() {
  return (
    <View style={styles.completedDeckPanel} testID="review-completed-panel" accessible={false}>
      <View style={styles.completedDeckVisual} testID="review-completed-visual" accessible={false}>
        <View style={[styles.completedDeckLayer, styles.completedDeckLayerBack]} />
        <View style={[styles.completedDeckLayer, styles.completedDeckLayerMiddle]} />
        <View style={styles.completedDeckFace}>
          <View style={styles.completedDeckSeal}>
            <Svg accessible={false} width={16} height={16} viewBox="0 0 16 16">
              <Path
                d="M3.5 8.5 6.7 11.3 12.5 5.5"
                fill="none"
                stroke={COLORS.ink}
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          </View>
        </View>
      </View>
    </View>
  );
}

function ReviewListSeparator() {
  return <View style={styles.listSeparator} />;
}

export function ReviewScreen({ route, navigation }: ReviewScreenProps) {
  const insets = useContext(SafeAreaInsetsContext) ?? ZERO_INSETS;
  const { t, locale } = useLocale();
  const { deckId } = route.params;
  const deck = getDeckById(deckId, locale);
  const reviewSurfaceLabel = t('review.surface.' + deckId) || t('review.surface.default');
  const [flaggedCards, setFlaggedCards] = useState<FlaggedCard[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [screenError, setScreenError] = useState<string | null>(null);
  const isReducedMotion = useReducedMotionPreference(null);
  const [isRetakeConfirming, setIsRetakeConfirming] = useState(false);
  const [isRetakeSubmitting, setIsRetakeSubmitting] = useState(false);
  const [retakeError, setRetakeError] = useState<string | null>(null);
  const [isFlaggedListVisible, setIsFlaggedListVisible] = useState(true);
  const [isRetakeVisible, setIsRetakeVisible] = useState(false);
  const entranceProgress = useSharedValue(0);
  const screenOpacity = useSharedValue(1);
  const screenTranslateY = useSharedValue(0);
  const retakeEntranceProgress = useSharedValue(0);
  const retakeSwapProgress = useSharedValue(0);
  const reviewDeckTheme = CARD_DECK_THEMES[deckId as keyof typeof CARD_DECK_THEMES] ?? CARD_DECK_THEMES.curriculo;
  const totalCards = deck?.cards.length ?? flaggedCards.length;
  const reviewItemDeckTintStyle = useMemo(
    () => ({
      backgroundColor: withAlpha(COLORS.surface, 0.96),
      borderColor: withAlpha(reviewDeckTheme.border, 0.34),
    }),
    [reviewDeckTheme]
  );
  const priorityMetaDeckTintStyle = useMemo(
    () => ({
      backgroundColor: withAlpha(reviewDeckTheme.surfaceMuted, 0.22),
      borderColor: withAlpha(reviewDeckTheme.border, 0.34),
    }),
    [reviewDeckTheme]
  );
  const stepBadgeDeckTintStyle = useMemo(
    () => ({
      backgroundColor: withAlpha(reviewDeckTheme.surfaceMuted, 0.3),
      borderColor: withAlpha(reviewDeckTheme.border, 0.38),
    }),
    [reviewDeckTheme]
  );
  const itemIndexDeckTintStyle = useMemo(
    () => ({ color: withAlpha(reviewDeckTheme.accent, 0.72) }),
    [reviewDeckTheme]
  );
  const reviewAccordionTintStyles = useMemo(
    () => ({
      reviewItem: reviewItemDeckTintStyle,
      priorityMeta: priorityMetaDeckTintStyle,
      stepBadge: stepBadgeDeckTintStyle,
      itemIndex: itemIndexDeckTintStyle,
      chipActive: {
        backgroundColor: withAlpha(reviewDeckTheme.surfaceMuted, 0.45),
        borderColor: withAlpha(reviewDeckTheme.border, 0.5),
      },
    }),
    [
      itemIndexDeckTintStyle,
      priorityMetaDeckTintStyle,
      reviewDeckTheme.border,
      reviewDeckTheme.surfaceMuted,
      reviewItemDeckTintStyle,
      stepBadgeDeckTintStyle,
    ]
  );
  const prefersReducedMotion = isReducedMotion !== false;
  const screenFrameStyle = useMemo(() => getScreenFrameStyle(insets), [insets.bottom, insets.top]);
  const scrollContentBottomPadding = useMemo(
    () => ({ paddingBottom: RETAKE_FOOTER_RESERVED_SPACE }),
    []
  );
  const revealListTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoExpandTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const retakeRevealTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const introAutoExpandCancelledRef = useRef(false);
  const hasPlayedPaperUnfoldRef = useRef(false);

  const playPaperUnfoldOnce = useCallback(() => {
    if (hasPlayedPaperUnfoldRef.current) {
      return;
    }

    hasPlayedPaperUnfoldRef.current = true;
    triggerSonicFeedback('paper-unfold');
  }, []);

  const clearIntroTimers = useCallback(() => {
    if (revealListTimeoutRef.current) {
      clearTimeout(revealListTimeoutRef.current);
      revealListTimeoutRef.current = null;
    }

    if (autoExpandTimeoutRef.current) {
      clearTimeout(autoExpandTimeoutRef.current);
      autoExpandTimeoutRef.current = null;
    }

    if (retakeRevealTimeoutRef.current) {
      clearTimeout(retakeRevealTimeoutRef.current);
      retakeRevealTimeoutRef.current = null;
    }
  }, []);

  const handleBackToHome = useCallback(() => {
    navigation.replace('Home');
  }, [navigation]);

  const handleRetake = useCallback(() => {
    setRetakeError(null);
    setIsRetakeConfirming(true);
  }, []);

  const handleCancelRetake = useCallback(() => {
    if (isRetakeSubmitting) {
      return;
    }

    setIsRetakeConfirming(false);
    setRetakeError(null);
  }, [isRetakeSubmitting]);

  const handleConfirmRetake = useCallback(async () => {
    if (isRetakeSubmitting) {
      return;
    }

    setIsRetakeSubmitting(true);
    setRetakeError(null);

    try {
      await archiveResult(deckId, flaggedCards.map((card) => card.id));
      setIsRetakeConfirming(false);
      navigation.navigate('Home');
    } catch (error) {
      console.error('Failed to retake deck from review:', error);
      setRetakeError(t('review.retake.error'));
    } finally {
      setIsRetakeSubmitting(false);
    }
  }, [deckId, flaggedCards, isRetakeSubmitting, navigation]);

  const loadReview = useCallback(async () => {
    clearIntroTimers();
    introAutoExpandCancelledRef.current = false;
    setIsLoading(true);
    setScreenError(null);
    setIsRetakeConfirming(false);
    setIsRetakeSubmitting(false);
    setRetakeError(null);

    try {
      const state = await loadDeckState(deckId);
      if (!state || !deck) {
        setScreenError(t('review.error.loadFailed'));
        return;
      }

      // Mark deck as completed
      if (!state.completedAt) {
        await markDeckCompleted(deckId);
        await recordCompletion(deckId);
      }

      // Filter cards marked "preciso melhorar"
      const flagged = deck.cards
        .filter((card: Card) => state.answers[card.id]?.response === 'preciso-melhorar')
        .map((card: Card) => ({
          ...card,
          answer: state.answers[card.id],
        }))
        .sort((a: Card, b: Card) => {
          const indexA = deck.cards.findIndex((c: Card) => c.id === a.id);
          const indexB = deck.cards.findIndex((c: Card) => c.id === b.id);
          return indexA - indexB;
        });

      setFlaggedCards(flagged);
      setExpandedId(prefersReducedMotion ? flagged[0]?.id ?? null : null);
      setIsFlaggedListVisible(prefersReducedMotion || flagged.length === 0);
      if (prefersReducedMotion) {
        entranceProgress.value = 1;
      } else {
        entranceProgress.value = 0;
        entranceProgress.value = withTiming(1, {
          duration: REVIEW_ENTER_MS,
          easing: REVIEW_EASE,
        });
      }
    } catch (error) {
      console.error('Failed to load review screen:', error);
      setScreenError(t('review.error.loadItems'));
    } finally {
      setIsLoading(false);
    }
  }, [clearIntroTimers, deck, deckId, entranceProgress, prefersReducedMotion, playPaperUnfoldOnce]);

  useEffect(() => {
    loadReview();
  }, [loadReview]);

  useEffect(() => {
    if (!prefersReducedMotion) {
      return;
    }

    entranceProgress.value = 1;
    screenOpacity.value = 1;
    screenTranslateY.value = 0;
  }, [entranceProgress, prefersReducedMotion, screenOpacity, screenTranslateY]);

  useEffect(() => {
    clearIntroTimers();

    if (flaggedCards.length === 0) {
      setIsFlaggedListVisible(true);
      setIsRetakeVisible(true);
      return;
    }

    if (prefersReducedMotion) {
      setIsFlaggedListVisible(true);
      setExpandedId(flaggedCards[0]?.id ?? null);
      setIsRetakeVisible(true);
      playPaperUnfoldOnce();
      return;
    }

    introAutoExpandCancelledRef.current = false;
    setExpandedId(null);
    setIsFlaggedListVisible(false);

    setIsRetakeVisible(false);

    revealListTimeoutRef.current = setTimeout(() => {
      setIsFlaggedListVisible(true);
    }, REVIEW_HEADER_LEAD_MS);

    const lastCardEntranceDelay =
      REVIEW_HEADER_LEAD_MS
      + Math.max(0, flaggedCards.length - 1) * REVIEW_CARD_STAGGER_MS
      + REVIEW_ENTER_MS;

    retakeRevealTimeoutRef.current = setTimeout(() => {
      setIsRetakeVisible(true);
    }, lastCardEntranceDelay);

    const totalIntroDelay = lastCardEntranceDelay + REVIEW_FOCUS_DELAY_MS + REVIEW_AUTO_EXPAND_DELAY_MS;

    autoExpandTimeoutRef.current = setTimeout(() => {
      if (introAutoExpandCancelledRef.current) {
        return;
      }

      setExpandedId((currentExpandedId) => currentExpandedId ?? flaggedCards[0]?.id ?? null);
    }, totalIntroDelay);

    return () => {
      clearIntroTimers();
    };
  }, [clearIntroTimers, flaggedCards, prefersReducedMotion]);

  useEffect(() => () => {
    clearIntroTimers();
  }, [clearIntroTimers]);

  useFocusEffect(
    useCallback(() => {
      hasPlayedPaperUnfoldRef.current = false;
      if (prefersReducedMotion) {
        screenOpacity.value = 1;
        screenTranslateY.value = 0;
      } else {
        screenOpacity.value = 0;
        screenTranslateY.value = 8;
        screenOpacity.value = withDelay(
          50,
          withTiming(1, { duration: REVIEW_EXIT_MS, easing: REVIEW_EASE })
        );
        screenTranslateY.value = withDelay(
          50,
          withTiming(0, { duration: REVIEW_EXIT_MS, easing: REVIEW_EASE })
        );
      }

      if (Platform.OS !== 'android') {
        return undefined;
      }

      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        handleBackToHome();
        return true;
      });

      return () => subscription.remove();
    }, [handleBackToHome, prefersReducedMotion, screenOpacity, screenTranslateY])
  );

  const titleStyle = useAnimatedStyle(() => ({
    opacity: interpolate(entranceProgress.value, [0, 0.35, 1], [0, 1, 1], Extrapolation.CLAMP),
    transform: [
      { translateY: interpolate(entranceProgress.value, [0, 0.35], [14, 0], Extrapolation.CLAMP) },
    ],
  }));

  const screenTransitionStyle = useAnimatedStyle(() => ({
    opacity: screenOpacity.value,
    transform: [{ translateY: screenTranslateY.value }],
  }));

  useEffect(() => {
    if (!isRetakeVisible) {
      retakeEntranceProgress.value = 0;
      return;
    }

    if (prefersReducedMotion) {
      retakeEntranceProgress.value = 1;
      return;
    }

    retakeEntranceProgress.value = 0;
    retakeEntranceProgress.value = withTiming(1, {
      duration: REVIEW_ENTER_MS,
      easing: REVIEW_EASE,
    });
  }, [isRetakeVisible, prefersReducedMotion, retakeEntranceProgress]);

  useEffect(() => {
    if (prefersReducedMotion) {
      retakeSwapProgress.value = isRetakeConfirming ? 1 : 0;
      return;
    }

    retakeSwapProgress.value = withTiming(isRetakeConfirming ? 1 : 0, {
      duration: isRetakeConfirming ? 260 : 180,
      easing: REVIEW_EASE,
    });
  }, [isRetakeConfirming, prefersReducedMotion, retakeSwapProgress]);

  const retakeZoneStyle = useAnimatedStyle(() => {
    const entranceTranslateY = interpolate(
      retakeEntranceProgress.value,
      [0, 1],
      [18, 0],
      Extrapolation.CLAMP
    );
    const confirmTranslateY = interpolate(
      retakeSwapProgress.value,
      [0, 1],
      [0, -4],
      Extrapolation.CLAMP
    );

    return {
      opacity:
        interpolate(retakeEntranceProgress.value, [0, 1], [0, 1], Extrapolation.CLAMP)
        * interpolate(retakeSwapProgress.value, [0, 1], [0.96, 1], Extrapolation.CLAMP),
      transform: [
        { translateY: entranceTranslateY + confirmTranslateY },
        {
          scale: interpolate(
            retakeEntranceProgress.value,
            [0, 1],
            [0.985, 1],
            Extrapolation.CLAMP
          ),
        },
      ],
    };
  });

  const handleExpandCard = useCallback((cardId: string) => {
    introAutoExpandCancelledRef.current = true;
    if (autoExpandTimeoutRef.current) {
      clearTimeout(autoExpandTimeoutRef.current);
      autoExpandTimeoutRef.current = null;
    }
    setExpandedId((currentExpandedId) => (currentExpandedId === cardId ? null : cardId));
  }, []);

  const keyExtractor = useCallback((card: FlaggedCard) => card.id, []);

  const renderFlaggedItem = useCallback(
    ({ item, index }: ListRenderItemInfo<FlaggedCard>) => (
      <StaggerItem
        index={index}
        isReducedMotion={prefersReducedMotion}
      >
        <ReviewChecklistAccordionItem
          card={item}
          itemNumber={index + 1}
          isExpanded={expandedId === item.id}
          isReducedMotion={prefersReducedMotion}
          tintStyles={reviewAccordionTintStyles}
          onExpandStart={playPaperUnfoldOnce}
          onPress={handleExpandCard}
        />
      </StaggerItem>
    ),
    [expandedId, handleExpandCard, playPaperUnfoldOnce, prefersReducedMotion, reviewAccordionTintStyles]
  );

  const reviewHeader = (
    <View style={styles.headerContainer}>
      <View style={styles.headerTopRow}>
        <Pressable
          onPress={handleBackToHome}
          style={({ pressed }) => [styles.headerMenuButton, pressed && styles.headerMenuButtonPressed]}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={t('review.back.a11y')}
          testID="review-back-action"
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
              stroke={COLORS.ink}
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        </Pressable>
        <View style={styles.headerTitleBlock}>
          <Text style={styles.deckTitleText}>{t('review.screenTitle')}</Text>
        </View>
      </View>

      <Animated.View style={[styles.headerBody, titleStyle]}>
        <Text style={styles.headerTitle} testID="review-summary-title">
          {flaggedCards.length === 0
            ? t('review.header.empty')
            : t('review.header.withItems', { count: flaggedCards.length, surface: reviewSurfaceLabel })}
        </Text>
        {flaggedCards.length === 0 ? (
          <Text style={styles.headerSupportText}>
            {t('review.empty.subtitle', { count: totalCards })}
          </Text>
        ) : null}
      </Animated.View>
    </View>
  );

  if (isLoading) {
    return <View style={styles.container} />;
  }

  if (screenError) {
    return (
      <View style={styles.centerState}>
        <Text style={styles.stateTitle}>{t('review.error.title')}</Text>
        <Text style={styles.stateText}>{screenError}</Text>
        <View style={styles.stateActions}>
          <Pressable
            onPress={loadReview}
            style={({ pressed }) => [styles.primaryAction, pressed && styles.pressed]}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={t('review.error.retakeA11y')}
          >
            <Text style={styles.primaryActionText}>{t('common.tryAgain')}</Text>
          </Pressable>
          <Pressable
            onPress={handleBackToHome}
            style={({ pressed }) => [styles.secondaryAction, pressed && styles.pressed]}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={t('review.back.a11y')}
          >
            <Text style={styles.secondaryActionText}>{t('common.back')}</Text>
          </Pressable>
        </View>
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
      {flaggedCards.length === 0 ? (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[styles.content, scrollContentBottomPadding]}
          showsVerticalScrollIndicator={false}
        >
          {reviewHeader}
          <CompletedDeckPanel />
        </ScrollView>
      ) : (
        <FlatList
          data={isFlaggedListVisible ? flaggedCards : []}
          keyExtractor={keyExtractor}
          renderItem={renderFlaggedItem}
          ListHeaderComponent={reviewHeader}
          ItemSeparatorComponent={ReviewListSeparator}
          style={styles.scrollView}
          contentContainerStyle={[styles.content, scrollContentBottomPadding]}
          showsVerticalScrollIndicator={false}
        />
      )}
      {isRetakeVisible ? (
        <View style={[
          styles.retakeFooter,
          isRetakeConfirming ? styles.retakeFooterConfirming : styles.retakeFooterResting,
        ]}>
          <Animated.View
            style={[
              styles.retakeZone,
              isRetakeConfirming && styles.retakeZoneConfirming,
              retakeZoneStyle,
            ]}
            accessible={isRetakeConfirming}
            accessibilityRole={isRetakeConfirming ? 'alert' : undefined}
            testID="review-retake-zone"
          >
            {isRetakeConfirming ? (
              <>
                <Text style={styles.retakeConfirmText}>
                  {t('review.retake.confirmText')}
                </Text>
                {retakeError ? <Text style={styles.retakeErrorText}>{retakeError}</Text> : null}
                <View style={styles.retakeConfirmActions}>
                  <Pressable
                    onPress={handleCancelRetake}
                    disabled={isRetakeSubmitting}
                    style={({ pressed }) => [
                      styles.retakeCancelAction,
                      pressed && styles.pressed,
                      isRetakeSubmitting && styles.disabledAction,
                    ]}
                    hitSlop={12}
                    accessibilityRole="button"
                    accessibilityLabel={t('review.retake.cancelA11y')}
                    testID="review-retake-cancel-action"
                  >
                    <Text style={styles.retakeCancelActionText}>{t('review.retake.cancel')}</Text>
                  </Pressable>
                  <Pressable
                    onPress={handleConfirmRetake}
                    disabled={isRetakeSubmitting}
                    style={({ pressed }) => [
                      styles.retakeConfirmAction,
                      pressed && styles.pressed,
                      isRetakeSubmitting && styles.disabledAction,
                    ]}
                    hitSlop={12}
                    accessibilityRole="button"
                    accessibilityLabel={t('review.retake.confirmA11y')}
                    testID="review-retake-confirm-action"
                  >
                    <Text style={styles.retakeConfirmActionText}>
                      {isRetakeSubmitting ? t('review.retake.confirming') : t('review.retake.confirm')}
                    </Text>
                  </Pressable>
                </View>
              </>
            ) : (
              <View style={styles.retakeFooterActionsRow}>
                <Pressable
                  onPress={handleRetake}
                  style={({ pressed }) => [styles.retakeAction, pressed && styles.pressed]}
                  hitSlop={12}
                  accessibilityRole="button"
                  accessibilityLabel={t('review.retake.actionA11y')}
                  accessibilityHint={t('review.retake.actionHint')}
                  testID="review-retake-action"
                >
                  <Text style={styles.retakeActionText}>{t('review.retake.action')}</Text>
                </Pressable>
                <Pressable
                  onPress={handleBackToHome}
                  style={({ pressed }) => [styles.returnAction, pressed && styles.pressed]}
                  hitSlop={12}
                  accessibilityRole="button"
                  accessibilityLabel={t('review.return.actionA11y')}
                  testID="review-return-action"
                >
                  <Text style={styles.returnActionText}>{t('review.return.action')}</Text>
                </Pressable>
              </View>
            )}
          </Animated.View>
        </View>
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
    borderRadius: RADII.lg,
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
    borderRadius: RADII.lg,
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
    gap: 0,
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
  headerBody: {
    gap: SPACING.sm,
    alignItems: 'center',
    marginTop: SPACING.lg,
  },
  headerEyebrow: {
    fontSize: TYPE_SCALE.xs,
    color: COLORS.textSecondary,
    fontWeight: FONT_WEIGHT.semibold,
    fontFamily: FONT_FAMILIES.semibold,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  headerTitle: {
    ...TITLE_ROLES.screenHeaderTitle,
    fontSize: 21,
    lineHeight: 30,
    color: COLORS.ink,
    maxWidth: '100%',
    letterSpacing: -0.1,
    textAlign: 'center',
  },
  headerSupportText: {
    fontSize: TYPE_SCALE.body,
    color: COLORS.bodySlate,
    lineHeight: 22,
    fontFamily: FONT_FAMILIES.regular,
    maxWidth: '96%',
    textAlign: 'center',
  },
  scrollView: {
    flex: 1,
  },
  content: {
  },
  retakeFooter: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    minHeight: RETAKE_FOOTER_RESERVED_SPACE,
    paddingHorizontal: 0,
    paddingTop: 0,
    paddingBottom: 0,
    backgroundColor: COLORS.canvas,
    borderTopWidth: 1,
    borderTopColor: withAlpha(COLORS.hairline, 0.65),
    justifyContent: 'center',
  },
  retakeFooterResting: {
    height: RETAKE_FOOTER_RESERVED_SPACE,
    paddingBottom: SPACING.sm,
  },
  retakeFooterConfirming: {
    paddingBottom: 0,
    alignItems: 'stretch',
  },
  completedDeckPanel: {
    marginTop: SPACING.md,
    marginBottom: SPACING.lg,
    paddingHorizontal: SPACING.sm,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.sm,
    alignItems: 'center',
  },
  completedDeckVisual: {
    width: 160,
    height: 108,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  completedDeckLayer: {
    position: 'absolute',
    width: 124,
    height: 74,
    borderRadius: RADII.lg,
    borderWidth: 1,
  },
  completedDeckLayerBack: {
    transform: [{ translateY: -14 }, { rotate: '-3deg' }],
    backgroundColor: withAlpha(COLORS.curriculoSurfaceMuted, 0.42),
    borderColor: withAlpha(COLORS.hairline, 0.9),
  },
  completedDeckLayerMiddle: {
    transform: [{ translateY: -8 }, { rotate: '2deg' }],
    backgroundColor: withAlpha(COLORS.portfolioSurfaceMuted, 0.4),
    borderColor: withAlpha(COLORS.hairline, 0.95),
  },
  completedDeckFace: {
    width: 130,
    height: 78,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    backgroundColor: COLORS.canvas,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.ink,
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 1,
  },
  completedDeckSeal: {
    width: 36,
    height: 36,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.warningFill,
    backgroundColor: COLORS.ember,
    alignItems: 'center',
    justifyContent: 'center',
  },
  retakeZone: {
    marginTop: 0,
    width: '100%',
    alignSelf: 'center',
  },
  retakeFooterActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingHorizontal: SPACING.inset,
    width: '100%',
  },
  retakeZoneConfirming: {
    flex: 1,
    borderTopWidth: 1,
    borderTopColor: COLORS.hairline,
    paddingTop: SPACING.lg,
    paddingHorizontal: SPACING.inset,
    paddingBottom: SPACING.inset + 20,
    borderRadius: RADII.xl,
    backgroundColor: withAlpha(COLORS.surface, 0.9),
    justifyContent: 'center',
    alignSelf: 'stretch',
  },
  retakeAction: {
    flex: 2,
    minHeight: 44,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  retakeActionText: {
    color: COLORS.ink,
    fontSize: TYPE_SCALE.base,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.bold,
  },
  returnAction: {
    flex: 3,
    minHeight: 44,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
  },
  returnActionText: {
    color: COLORS.ink,
    fontSize: TYPE_SCALE.base,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.bold,
  },
  retakeConfirmTitle: {
    fontSize: TYPE_SCALE.label,
    color: COLORS.ink,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.bold,
    letterSpacing: 0.4,
    marginBottom: SPACING.xxs,
  },
  retakeConfirmText: {
    fontSize: TYPE_SCALE.base,
    color: COLORS.bodySlate,
    lineHeight: 20,
    fontFamily: FONT_FAMILIES.regular,
    marginTop: SPACING.xxs,
  },
  retakeErrorText: {
    fontSize: TYPE_SCALE.base,
    color: COLORS.ink,
    lineHeight: 20,
    fontFamily: FONT_FAMILIES.regular,
    marginTop: SPACING.sm,
  },
  retakeConfirmActions: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.xl,
  },
  retakeCancelAction: {
    flex: 1,
    minHeight: 48,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.inset,
    paddingVertical: SPACING.md,
  },
  retakeCancelActionText: {
    color: COLORS.ink,
    fontSize: TYPE_SCALE.base,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.bold,
  },
  retakeConfirmAction: {
    flex: 1,
    minHeight: 48,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.warningFill,
    backgroundColor: COLORS.warningSurface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.inset,
    paddingVertical: SPACING.md,
  },
  retakeConfirmActionText: {
    color: COLORS.ink,
    fontSize: TYPE_SCALE.base,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.bold,
  },
  listSeparator: {
    height: SPACING.sm,
  },
  staggerItem: {
    position: 'relative',
  },
  pressed: {
    opacity: 0.88,
  },
  disabledAction: {
    opacity: 0.6,
  },
});


