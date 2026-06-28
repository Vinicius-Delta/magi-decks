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
import { useAnalytics } from '../analytics';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';
import { ReviewChecklistAccordionItem } from '../components/review/ReviewChecklistAccordionItem';
import { AppButton, IconButton, ScreenHeader, StateCard, SurfaceCard } from '../components/ui';
import {
  getDeckAccentTextStyle,
  getDeckMutedTintStyle,
  getDeckStepBadgeTintStyle,
  getDeckSurfaceTintStyle,
  getDeckTheme,
} from '../theme/deckThemes';
import { WEB_APP_FOREGROUND_FRAME, getScreenFrameStyle } from '../theme/layout';
import { COLORS, FONT_FAMILIES, FONT_WEIGHT, RADII, SPACING, TITLE_ROLES, TYPE_SCALE, ZERO_INSETS, withAlpha } from '../theme/tokens';

interface ReviewCardWithAnswer extends Card {
  answer: CardAnswer;
}

type ReviewViewMode = 'flagged' | 'all';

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

function ClearStatePanel({
  checkedCount,
  checkedCountLabel,
  nextStep,
  readoutLabelStyle,
  readoutStyle,
  sealHaloStyle,
  sealStyle,
  tintStyle,
  title,
}: {
  checkedCount: number;
  checkedCountLabel: string;
  nextStep: string;
  readoutLabelStyle: ReturnType<typeof getDeckAccentTextStyle>;
  readoutStyle: {
    backgroundColor: string;
    borderColor: string;
  };
  sealHaloStyle: {
    backgroundColor: string;
    borderColor: string;
  };
  sealStyle: {
    backgroundColor: string;
    borderColor: string;
  };
  tintStyle: ReturnType<typeof getDeckSurfaceTintStyle>;
  title: string;
}) {
  return (
    <SurfaceCard style={[styles.clearStateCard, tintStyle]} testID="review-clear-state">
      <View style={[styles.clearStateSealHalo, sealHaloStyle]}>
        <View style={[styles.clearStateSeal, sealStyle]} testID="review-clear-state-seal">
          <Svg accessible={false} width={20} height={20} viewBox="0 0 16 16">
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
      <View style={styles.clearStateCopyBlock}>
        <Text style={styles.clearStateTitle}>{title}</Text>
      </View>
      <View style={[styles.clearStateReadoutRow, readoutStyle]} testID="review-clear-state-readout">
        <Text style={[styles.clearStateReadoutLabel, readoutLabelStyle]}>{checkedCountLabel}</Text>
        <Text style={styles.clearStateReadoutValue}>{checkedCount}</Text>
      </View>
      <View style={styles.clearStateDivider} />
      <Text style={styles.clearStateNextStep}>{nextStep}</Text>
    </SurfaceCard>
  );
}

function ReviewListSeparator() {
  return <View style={styles.listSeparator} />;
}

export function ReviewScreen({ route, navigation }: ReviewScreenProps) {
  const insets = useContext(SafeAreaInsetsContext) ?? ZERO_INSETS;
  const { t, locale } = useLocale();
  const { track } = useAnalytics();
  const { deckId } = route.params;
  const deck = getDeckById(deckId, locale);
  const reviewSurfaceLabel = t('review.surface.' + deckId) || t('review.surface.default');
  const [flaggedCards, setFlaggedCards] = useState<ReviewCardWithAnswer[]>([]);
  const [allReviewCards, setAllReviewCards] = useState<ReviewCardWithAnswer[]>([]);
  const [viewMode, setViewMode] = useState<ReviewViewMode>('flagged');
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
  const reviewDeckTheme = getDeckTheme(deckId);
  const totalCards = deck?.cards.length ?? flaggedCards.length;
  const reviewItemDeckTintStyle = useMemo(
    () => getDeckSurfaceTintStyle(reviewDeckTheme),
    [reviewDeckTheme]
  );
  const clearStateDeckTintStyle = useMemo(
    () => getDeckSurfaceTintStyle(reviewDeckTheme, {
      surfaceAlpha: 0.92,
      borderAlpha: 0.46,
      baseSurface: COLORS.canvas,
    }),
    [reviewDeckTheme]
  );
  const clearStateSealStyle = useMemo(
    () => ({
      backgroundColor: withAlpha(reviewDeckTheme.surfaceMuted, 0.82),
      borderColor: withAlpha(reviewDeckTheme.border, 0.8),
    }),
    [reviewDeckTheme.border, reviewDeckTheme.surfaceMuted]
  );
  const clearStateSealHaloStyle = useMemo(
    () => ({
      backgroundColor: withAlpha(reviewDeckTheme.accent, 0.08),
      borderColor: withAlpha(reviewDeckTheme.border, 0.28),
    }),
    [reviewDeckTheme.accent, reviewDeckTheme.border]
  );
  const clearStateReadoutStyle = useMemo(
    () => ({
      backgroundColor: withAlpha(reviewDeckTheme.surfaceMuted, 0.4),
      borderColor: withAlpha(reviewDeckTheme.border, 0.5),
    }),
    [reviewDeckTheme.border, reviewDeckTheme.surfaceMuted]
  );
  const clearStateReadoutLabelStyle = useMemo(
    () => getDeckAccentTextStyle(reviewDeckTheme, 0.88),
    [reviewDeckTheme]
  );
  const priorityMetaDeckTintStyle = useMemo(
    () => getDeckMutedTintStyle(reviewDeckTheme),
    [reviewDeckTheme]
  );
  const stepBadgeDeckTintStyle = useMemo(
    () => getDeckStepBadgeTintStyle(reviewDeckTheme),
    [reviewDeckTheme]
  );
  const itemIndexDeckTintStyle = useMemo(
    () => getDeckAccentTextStyle(reviewDeckTheme),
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
  const isAllTipsMode = viewMode === 'all';
  const showingClearState = viewMode === 'flagged' && flaggedCards.length === 0;
  const activeListCards = isAllTipsMode ? allReviewCards : flaggedCards;
  const isListVisible = isAllTipsMode || isFlaggedListVisible;
  const deckCardIndexById = useMemo(() => {
    const indexById = new Map<string, number>();
    deck?.cards.forEach((card, index) => {
      indexById.set(card.id, index + 1);
    });
    return indexById;
  }, [deck?.cards]);
  const screenFrameStyle = useMemo(() => getScreenFrameStyle(insets), [insets.bottom, insets.top]);
  const scrollContentBottomPadding = useMemo(
    () => ({ paddingBottom: RETAKE_FOOTER_RESERVED_SPACE }),
    []
  );
  const revealListTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoExpandTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const retakeRevealTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const introAutoExpandCancelledRef = useRef(false);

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

  const handleShowAllTips = useCallback(() => {
    clearIntroTimers();
    introAutoExpandCancelledRef.current = true;
    setViewMode('all');
    setExpandedId(null);
    setIsFlaggedListVisible(true);
  }, [clearIntroTimers]);

  const handleShowFlaggedOnly = useCallback(() => {
    setViewMode('flagged');
    setExpandedId(null);
  }, []);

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
    setViewMode('flagged');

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
        const flaggedCount = deck.cards.filter(
          (card: Card) => state.answers[card.id]?.response === 'preciso-melhorar'
        ).length;
        track('deck_completed', {
          deck_id: deckId,
          flagged_count: flaggedCount,
        });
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

      const allCards = deck.cards
        .map((card: Card) => {
          const answer = state.answers[card.id];
          if (!answer) {
            return null;
          }

          return {
            ...card,
            answer,
          };
        })
        .filter((card): card is ReviewCardWithAnswer => card !== null);

      setAllReviewCards(allCards);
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
  }, [clearIntroTimers, deck, deckId, entranceProgress, prefersReducedMotion, track]);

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

    if (viewMode === 'all') {
      return;
    }

    if (flaggedCards.length === 0) {
      setIsFlaggedListVisible(true);
      setIsRetakeVisible(true);
      return;
    }

    if (prefersReducedMotion) {
      setIsFlaggedListVisible(true);
      setExpandedId(flaggedCards[0]?.id ?? null);
      setIsRetakeVisible(true);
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
  }, [clearIntroTimers, flaggedCards, prefersReducedMotion, viewMode]);

  useEffect(() => () => {
    clearIntroTimers();
  }, [clearIntroTimers]);

  useFocusEffect(
    useCallback(() => {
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

  const clearStateStyle = useAnimatedStyle(() => ({
    opacity: interpolate(entranceProgress.value, [0, 0.5, 1], [0, 0.3, 1], Extrapolation.CLAMP),
    transform: [
      { translateY: interpolate(entranceProgress.value, [0, 1], [20, 0], Extrapolation.CLAMP) },
      { scale: interpolate(entranceProgress.value, [0, 1], [0.988, 1], Extrapolation.CLAMP) },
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

  const keyExtractor = useCallback((card: ReviewCardWithAnswer) => card.id, []);

  const renderReviewItem = useCallback(
    ({ item, index }: ListRenderItemInfo<ReviewCardWithAnswer>) => {
      const itemNumber = isAllTipsMode
        ? deckCardIndexById.get(item.id) ?? index + 1
        : index + 1;
      const tone = isAllTipsMode && item.answer?.response === 'ja-fiz' ? 'approved' : 'flagged';
      const skipListStagger = prefersReducedMotion || isAllTipsMode;

      return (
        <StaggerItem
          index={index}
          isReducedMotion={skipListStagger}
        >
          <ReviewChecklistAccordionItem
            card={item}
            itemNumber={itemNumber}
            isExpanded={expandedId === item.id}
            isReducedMotion={prefersReducedMotion}
            tintStyles={reviewAccordionTintStyles}
            tone={tone}
            showApprovedBadge={isAllTipsMode}
            onPress={handleExpandCard}
          />
        </StaggerItem>
      );
    },
    [
      deckCardIndexById,
      expandedId,
      handleExpandCard,
      isAllTipsMode,
      prefersReducedMotion,
      reviewAccordionTintStyles,
    ]
  );

  const reviewHeader = (
    <Animated.View style={titleStyle}>
      <ScreenHeader
        leadingAction={(
          <IconButton
            accessibilityLabel={t('review.back.a11y')}
            onPress={handleBackToHome}
            style={styles.headerMenuButton}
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
          </IconButton>
        )}
        mainTitle={
          isAllTipsMode
            ? t('review.allTips.header', { surface: reviewSurfaceLabel })
            : flaggedCards.length === 0
              ? undefined
              : t('review.header.withItems', { count: flaggedCards.length, surface: reviewSurfaceLabel })
        }
        mainTitleTestID="review-summary-title"
        reserveMainTitleSpace={!isAllTipsMode && flaggedCards.length === 0}
        subtitle={
          isAllTipsMode || flaggedCards.length > 0
            ? t('review.empty.subtitle', { count: totalCards })
            : undefined
        }
        topTitle={t('review.screenTitle')}
      />
    </Animated.View>
  );

  if (isLoading) {
    return <View style={styles.container} />;
  }

  if (screenError) {
    return (
      <View style={styles.centerState}>
        <StateCard
          actions={(
            <View style={styles.stateActions}>
              <AppButton
                accessibilityLabel={t('review.error.retakeA11y')}
                label={t('common.tryAgain')}
                onPress={loadReview}
                variant="primary"
              />
              <AppButton
                accessibilityLabel={t('review.back.a11y')}
                label={t('common.back')}
                onPress={handleBackToHome}
                variant="secondary"
              />
            </View>
          )}
          body={screenError}
          title={t('review.error.title')}
        />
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
      {showingClearState ? (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[styles.content, scrollContentBottomPadding]}
          showsVerticalScrollIndicator={false}
        >
          {reviewHeader}
          <Animated.View style={[styles.clearStatePanel, clearStateStyle]}>
            <ClearStatePanel
              checkedCount={totalCards}
              checkedCountLabel={t('review.empty.checkedLabel')}
              nextStep={t('review.empty.nextStep')}
              readoutLabelStyle={clearStateReadoutLabelStyle}
              readoutStyle={clearStateReadoutStyle}
              sealHaloStyle={clearStateSealHaloStyle}
              sealStyle={clearStateSealStyle}
              tintStyle={clearStateDeckTintStyle}
              title={t('review.empty.title', { surface: reviewSurfaceLabel })}
            />
          </Animated.View>
        </ScrollView>
      ) : (
        <FlatList
          data={isListVisible ? activeListCards : []}
          keyExtractor={keyExtractor}
          renderItem={renderReviewItem}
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
                  <AppButton
                    onPress={handleCancelRetake}
                    disabled={isRetakeSubmitting}
                    accessibilityLabel={t('review.retake.cancelA11y')}
                    label={t('review.retake.cancel')}
                    style={styles.retakeCancelAction}
                    testID="review-retake-cancel-action"
                    variant="secondary"
                  />
                  <AppButton
                    onPress={handleConfirmRetake}
                    disabled={isRetakeSubmitting}
                    accessibilityLabel={t('review.retake.confirmA11y')}
                    label={isRetakeSubmitting ? t('review.retake.confirming') : t('review.retake.confirm')}
                    loading={isRetakeSubmitting}
                    style={styles.retakeConfirmAction}
                    testID="review-retake-confirm-action"
                    variant="warning"
                  />
                </View>
              </>
            ) : (
              <View style={styles.retakeFooterActionsRow}>
                <AppButton
                  onPress={handleRetake}
                  accessibilityLabel={t('review.retake.actionA11y')}
                  accessibilityHint={t('review.retake.actionHint')}
                  label={t('review.retake.action')}
                  style={styles.retakeAction}
                  testID="review-retake-action"
                  variant="secondary"
                />
                <AppButton
                  onPress={isAllTipsMode ? handleShowFlaggedOnly : handleShowAllTips}
                  accessibilityLabel={
                    isAllTipsMode
                      ? t('review.allTips.backToFlaggedA11y')
                      : t('review.allTips.actionA11y')
                  }
                  label={isAllTipsMode ? t('review.allTips.backToFlagged') : t('review.allTips.action')}
                  style={styles.allTipsToggleAction}
                  testID="review-all-tips-toggle-action"
                  variant="secondary"
                />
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
    fontSize: 16,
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
  clearStatePanel: {
    marginTop: SPACING.sm,
    marginBottom: SPACING.lg,
    paddingHorizontal: SPACING.sm,
  },
  clearStateCard: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xxl,
    paddingBottom: SPACING.xl,
  },
  clearStateSealHalo: {
    alignSelf: 'center',
    width: 78,
    height: 78,
    borderRadius: RADII.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  clearStateSeal: {
    width: 52,
    height: 52,
    borderRadius: RADII.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearStateCopyBlock: {
    alignItems: 'center',
    gap: SPACING.sm,
  },
  clearStateTitle: {
    ...TITLE_ROLES.promptTitle,
    textAlign: 'center',
    fontSize: 23,
  },
  clearStateReadoutRow: {
    marginTop: SPACING.xl,
    minHeight: 70,
    borderRadius: RADII.soft,
    borderWidth: 1,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.lg,
  },
  clearStateReadoutLabel: {
    fontSize: TYPE_SCALE.sm,
    fontFamily: FONT_FAMILIES.semibold,
    fontWeight: FONT_WEIGHT.semibold,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    flexShrink: 1,
  },
  clearStateReadoutValue: {
    fontSize: 30,
    lineHeight: 34,
    color: COLORS.ink,
    fontFamily: FONT_FAMILIES.semibold,
    fontWeight: FONT_WEIGHT.semibold,
    textAlign: 'right',
  },
  clearStateDivider: {
    height: 1,
    backgroundColor: withAlpha(COLORS.hairline, 0.8),
    marginTop: SPACING.lg,
    marginBottom: SPACING.md,
  },
  clearStateNextStep: {
    fontSize: TYPE_SCALE.base,
    lineHeight: 20,
    color: COLORS.textSecondary,
    fontFamily: FONT_FAMILIES.regular,
    textAlign: 'center',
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
  },
  allTipsToggleAction: {
    flex: 3,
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
  },
  retakeConfirmAction: {
    flex: 1,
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


