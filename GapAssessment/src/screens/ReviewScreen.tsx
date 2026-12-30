import React, { useEffect, useState, useCallback, useContext, useMemo, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  BackHandler,
  Platform,
} from 'react-native';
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
import { getDeckById, getDecks } from '../data/decks';
import { useLocale } from '../i18n/LocaleContext';
import type { Card } from '../types';
import { loadDeckState, loadDeckStates, markDeckCompleted, markDeckStarted, archiveResult } from '../storage/deckStorage';
import { recordCompletion, recordDeckEntry } from '../storage/metricsStorage';
import { useAnalytics } from '../analytics';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';
import { ReviewCarousel, type ReviewCarouselCard } from '../components/review/ReviewCarousel';
import { AppButton, IconButton, ScreenHeader, StateCard, SurfaceCard } from '../components/ui';
import { getDeckTheme, type DeckTheme } from '../theme/deckThemes';
import { SCREEN_FRAME_HORIZONTAL_PADDING, WEB_APP_FOREGROUND_FRAME, getScreenFrameStyle } from '../theme/layout';
import { COLORS, FONT_FAMILIES, FONT_WEIGHT, RADII, SPACING, TYPE_SCALE, ZERO_INSETS, withAlpha } from '../theme/tokens';
import { triggerDiagnosticHaptic } from '../utils/diagnosticHaptics';
import { triggerSonicFeedback } from '../utils/sonicFeedback';

type ReviewViewMode = 'flagged' | 'all';

const REVIEW_EASE = Easing.bezier(0.22, 1, 0.36, 1);
const REVIEW_ENTER_MS = 220;
const REVIEW_EXIT_MS = 160;

function ClearStatePanel({
  checkedCount,
  checkedCountLabel,
  nextStep,
  theme,
  title,
}: {
  checkedCount: number;
  checkedCountLabel: string;
  nextStep: string;
  theme: DeckTheme;
  title: string;
}) {
  return (
    <SurfaceCard
      radius={RADII.prompt}
      style={[styles.clearStateCard, { backgroundColor: theme.surface }]}
      testID="review-clear-state"
      tone={theme.surfaceMuted}
    >
      <View style={styles.clearStateSeal} testID="review-clear-state-seal">
        <Svg accessible={false} width={24} height={24} viewBox="0 0 16 16">
          <Path
            d="M3.5 8.5 6.7 11.3 12.5 5.5"
            fill="none"
            stroke={COLORS.canvas}
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      </View>
      <Text style={[styles.clearStateTitle, { color: theme.title }]}>{title}</Text>
      <View style={[styles.clearStateReadoutRow, { borderColor: theme.border }]} testID="review-clear-state-readout">
        <Text style={[styles.clearStateReadoutLabel, { color: theme.onSurface }]}>{checkedCountLabel}</Text>
        <Text style={[styles.clearStateReadoutValue, { color: theme.title }]}>{checkedCount}</Text>
      </View>
      <Text style={[styles.clearStateNextStep, { color: theme.onSurface }]}>{nextStep}</Text>
    </SurfaceCard>
  );
}

export function ReviewScreen({ route, navigation }: ReviewScreenProps) {
  const insets = useContext(SafeAreaInsetsContext) ?? ZERO_INSETS;
  const { t, locale } = useLocale();
  const { track } = useAnalytics();
  const { deckId } = route.params;
  const deck = getDeckById(deckId, locale);
  const reviewSurfaceLabel = t('review.surface.' + deckId) || t('review.surface.default');
  const [flaggedCards, setFlaggedCards] = useState<ReviewCarouselCard[]>([]);
  const [allReviewCards, setAllReviewCards] = useState<ReviewCarouselCard[]>([]);
  const [viewMode, setViewMode] = useState<ReviewViewMode>('flagged');
  const [nextDeckId, setNextDeckId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [screenError, setScreenError] = useState<string | null>(null);
  const [dockError, setDockError] = useState<string | null>(null);
  const isReducedMotion = useReducedMotionPreference(null);
  const [isRetakeConfirming, setIsRetakeConfirming] = useState(false);
  const [isRetakeSubmitting, setIsRetakeSubmitting] = useState(false);
  const [retakeError, setRetakeError] = useState<string | null>(null);
  const entranceProgress = useSharedValue(0);
  const screenOpacity = useSharedValue(1);
  const screenTranslateY = useSharedValue(0);
  const isOpeningDeckRef = useRef(false);
  const reviewDeckTheme = getDeckTheme(deckId);
  const totalCards = deck?.cards.length ?? flaggedCards.length;
  const prefersReducedMotion = isReducedMotion !== false;
  const isAllTipsMode = viewMode === 'all';
  const showingClearState = viewMode === 'flagged' && flaggedCards.length === 0;
  const activeListCards = isAllTipsMode ? allReviewCards : flaggedCards;
  const screenFrameStyle = useMemo(
    () => getScreenFrameStyle(insets, { horizontal: 0, top: SPACING.md, bottom: 0 }),
    [insets.bottom, insets.top]
  );

  const handleBackToHome = useCallback(() => {
    navigation.replace('Home');
  }, [navigation]);

  const handleShowAllTips = useCallback(() => {
    setViewMode('all');
  }, []);

  const handleShowFlaggedOnly = useCallback(() => {
    setViewMode('flagged');
  }, []);

  const handleOpenNextDeck = useCallback(async () => {
    if (!nextDeckId || isOpeningDeckRef.current) {
      return;
    }

    isOpeningDeckRef.current = true;
    setDockError(null);

    try {
      await markDeckStarted(nextDeckId);
      // The deck under review is complete, so there is always another completed deck here.
      await recordDeckEntry(nextDeckId, true);
      track('deck_started', {
        deck_id: nextDeckId,
        has_completed_other_deck: true,
      });
      await triggerDiagnosticHaptic('deck-start');
      triggerSonicFeedback('deck-start');
      navigation.replace('Card', { deckId: nextDeckId });
    } catch (error) {
      console.error('Failed to open the next deck from review:', error);
      setDockError(t('home.error.openDeck'));
      isOpeningDeckRef.current = false;
    }
  }, [navigation, nextDeckId, t, track]);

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
    setIsLoading(true);
    setScreenError(null);
    setDockError(null);
    setIsRetakeConfirming(false);
    setIsRetakeSubmitting(false);
    setRetakeError(null);
    setViewMode('flagged');
    isOpeningDeckRef.current = false;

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
        .filter((card): card is ReviewCarouselCard => card !== null);

      // The next deck to offer: the first one still open, in Home order after this one.
      const deckIds = getDecks(locale).map((item) => item.id);
      const states = await loadDeckStates(deckIds);
      const position = deckIds.indexOf(deckId);
      const upcoming = [...deckIds.slice(position + 1), ...deckIds.slice(0, position)];
      setNextDeckId(upcoming.find((id) => !states[id]?.completedAt) ?? null);

      setAllReviewCards(allCards);
      setFlaggedCards(flagged);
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
  }, [deck, deckId, entranceProgress, locale, prefersReducedMotion, track]);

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

  useEffect(() => {
    if (Platform.OS !== 'android' || !isRetakeConfirming) {
      return undefined;
    }

    // Back closes the sheet first; registered after the screen handler, so it runs before it.
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      handleCancelRetake();
      return true;
    });

    return () => subscription.remove();
  }, [handleCancelRetake, isRetakeConfirming]);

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

  const reviewHeader = (
    <Animated.View style={titleStyle}>
      <ScreenHeader
        containerStyle={styles.header}
        leadingAction={(
          <IconButton
            accessibilityLabel={t('review.back.a11y')}
            onPress={handleBackToHome}
            style={styles.headerBackButton}
            testID="review-back-action"
          >
            <Svg accessible={false} width={16} height={16} viewBox="0 0 16 16">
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
        trailingAction={(
          <IconButton
            accessibilityHint={t('review.retake.actionHint')}
            accessibilityLabel={t('review.retake.actionA11y')}
            onPress={handleRetake}
            style={styles.headerRetakeButton}
            testID="review-retake-action"
          >
            <Svg accessible={false} width={20} height={20} viewBox="0 0 20 20">
              <Path
                d="M4.5 7.5a6 6 0 1 1-.4 4M4 3.5v4.2h4.2"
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
        mainTitleStyle={styles.headline}
        mainTitleTestID="review-summary-title"
        reserveMainTitleSpace={!isAllTipsMode && flaggedCards.length === 0}
        subtitle={
          isAllTipsMode || flaggedCards.length > 0
            ? t('review.empty.subtitle', { count: totalCards })
            : undefined
        }
        subtitleStyle={styles.headlineSupport}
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

  const allTipsToggle = (style: object) => (
    <AppButton
      accessibilityLabel={
        isAllTipsMode ? t('review.allTips.backToFlaggedA11y') : t('review.allTips.actionA11y')
      }
      label={isAllTipsMode ? t('review.allTips.backToFlagged') : t('review.allTips.action')}
      onPress={isAllTipsMode ? handleShowFlaggedOnly : handleShowAllTips}
      style={style}
      testID="review-all-tips-toggle-action"
      variant="secondary"
    />
  );

  return (
    <Animated.View
      style={[
        styles.container,
        screenTransitionStyle,
        WEB_APP_FOREGROUND_FRAME,
        screenFrameStyle,
      ]}
    >
      {reviewHeader}
      {showingClearState ? (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.clearStatePanel}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View style={clearStateStyle}>
            <ClearStatePanel
              checkedCount={totalCards}
              checkedCountLabel={t('review.empty.checkedLabel')}
              nextStep={t('review.empty.nextStep')}
              theme={reviewDeckTheme}
              title={t('review.empty.title', { surface: reviewSurfaceLabel })}
            />
          </Animated.View>
        </ScrollView>
      ) : (
        <ReviewCarousel
          key={viewMode}
          cards={activeListCards}
          highlightColor={deckId === 'linkedin' ? COLORS.highlightOnBlue : undefined}
          isReducedMotion={prefersReducedMotion}
          showApprovedBadge={isAllTipsMode}
          theme={reviewDeckTheme}
        />
      )}

      <View style={styles.dock} testID="review-dock">
        {dockError ? <Text style={styles.errorText}>{dockError}</Text> : null}
        {nextDeckId ? (
          <>
            <AppButton
              deckId={nextDeckId}
              label={t('review.next.' + nextDeckId)}
              onPress={handleOpenNextDeck}
              testID="review-next-deck-action"
              variant="deck"
            />
            <View style={styles.dockRow}>
              <AppButton
                label={t('review.done')}
                onPress={handleBackToHome}
                style={styles.doneAction}
                testID="review-done-action"
                variant="secondary"
              />
              {allTipsToggle(styles.allTipsToggleAction)}
            </View>
          </>
        ) : (
          <>
            <AppButton
              deckId={deckId}
              label={t('review.done')}
              onPress={handleBackToHome}
              testID="review-done-action"
              variant="deck"
            />
            {allTipsToggle(styles.fullWidthAction)}
          </>
        )}
      </View>

      {isRetakeConfirming ? (
        <View style={styles.sheetLayer}>
          <Pressable accessible={false} onPress={handleCancelRetake} style={styles.scrim} />
          <View
            accessibilityRole="alert"
            accessibilityViewIsModal
            style={[styles.sheet, { paddingBottom: insets.bottom + SPACING.xl }]}
            testID="review-retake-zone"
          >
            <Text accessibilityRole="header" style={styles.sheetTitle}>
              {t('review.retake.confirmTitle')}
            </Text>
            <Text style={styles.sheetText}>{t('review.retake.confirmText')}</Text>
            {retakeError ? <Text style={styles.errorText}>{retakeError}</Text> : null}
            <View style={styles.sheetActions}>
              <AppButton
                onPress={handleCancelRetake}
                disabled={isRetakeSubmitting}
                accessibilityLabel={t('review.retake.cancelA11y')}
                label={t('review.retake.cancel')}
                style={styles.sheetAction}
                testID="review-retake-cancel-action"
                variant="secondary"
              />
              <AppButton
                onPress={handleConfirmRetake}
                disabled={isRetakeSubmitting}
                accessibilityLabel={t('review.retake.confirmA11y')}
                label={isRetakeSubmitting ? t('review.retake.confirming') : t('review.retake.confirm')}
                loading={isRetakeSubmitting}
                style={styles.sheetAction}
                testID="review-retake-confirm-action"
                variant="warning"
              />
            </View>
          </View>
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
  stateActions: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.xl,
  },
  header: {
    paddingHorizontal: SCREEN_FRAME_HORIZONTAL_PADDING,
    gap: SPACING.sm,
    paddingBottom: SPACING.md,
  },
  headerBackButton: {
    position: 'absolute',
    left: 0,
  },
  headerRetakeButton: {
    position: 'absolute',
    right: 0,
  },
  headline: {
    fontSize: 19,
    lineHeight: 26,
    maxWidth: 300,
  },
  headlineSupport: {
    lineHeight: 20,
    color: COLORS.textSecondary,
  },
  scrollView: {
    flex: 1,
  },
  clearStatePanel: {
    paddingHorizontal: SCREEN_FRAME_HORIZONTAL_PADDING,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.lg,
  },
  clearStateCard: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xxxl,
    paddingBottom: SPACING.xxxl,
  },
  clearStateSeal: {
    alignSelf: 'center',
    width: 56,
    height: 56,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.ink,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xxl,
  },
  clearStateTitle: {
    textAlign: 'center',
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -0.3,
    fontFamily: FONT_FAMILIES.semibold,
    fontWeight: FONT_WEIGHT.semibold,
  },
  clearStateReadoutRow: {
    marginTop: SPACING.xxl,
    minHeight: 76,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    marginBottom: SPACING.xl,
    paddingVertical: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.lg,
  },
  clearStateReadoutLabel: {
    fontSize: 15,
    fontFamily: FONT_FAMILIES.semibold,
    fontWeight: FONT_WEIGHT.semibold,
    flexShrink: 1,
  },
  clearStateReadoutValue: {
    fontSize: 32,
    lineHeight: 36,
    fontFamily: FONT_FAMILIES.semibold,
    fontWeight: FONT_WEIGHT.semibold,
    textAlign: 'right',
  },
  clearStateNextStep: {
    fontSize: TYPE_SCALE.body,
    lineHeight: 22,
    fontFamily: FONT_FAMILIES.regular,
    textAlign: 'center',
  },
  dock: {
    gap: SPACING.compact,
    paddingTop: SPACING.md,
    // The screen frame already keeps clear of the system bar.
    paddingBottom: SPACING.md,
    paddingHorizontal: SPACING.inset,
    borderTopWidth: 1,
    borderTopColor: COLORS.hairline,
    backgroundColor: COLORS.canvas,
  },
  dockRow: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  doneAction: {
    flex: 2,
  },
  allTipsToggleAction: {
    flex: 3,
  },
  fullWidthAction: {
    alignSelf: 'stretch',
  },
  sheetLayer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
  },
  scrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: withAlpha(COLORS.ink, 0.38),
  },
  sheet: {
    borderWidth: 2.5,
    borderBottomWidth: 0,
    borderColor: COLORS.ink,
    borderTopLeftRadius: RADII.softCard,
    borderTopRightRadius: RADII.softCard,
    backgroundColor: COLORS.canvas,
    paddingTop: SPACING.xxl,
    paddingHorizontal: SPACING.xxl,
  },
  sheetTitle: {
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -0.3,
    color: COLORS.ink,
    fontFamily: FONT_FAMILIES.semibold,
    fontWeight: FONT_WEIGHT.semibold,
  },
  sheetText: {
    fontSize: TYPE_SCALE.body,
    color: COLORS.textSecondary,
    lineHeight: 20,
    fontFamily: FONT_FAMILIES.regular,
    marginTop: SPACING.sm,
  },
  errorText: {
    fontSize: TYPE_SCALE.base,
    color: COLORS.ink,
    lineHeight: 20,
    fontFamily: FONT_FAMILIES.regular,
    textAlign: 'center',
    marginTop: SPACING.xs,
  },
  sheetActions: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.xxl,
  },
  sheetAction: {
    flex: 1,
  },
});
