import React, { useCallback } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { useLocale } from '../../i18n/LocaleContext';
import type { Card } from '../../types';
import { COLORS, FONT_FAMILIES, FONT_WEIGHT, RADII, SPACING, TYPE_SCALE } from '../../theme/tokens';
import { ReviewFlaggedItemExpandedContent, type ReviewFaceColors } from './ReviewFlaggedItemExpandedContent';
import { RELIEF_PRESSED_STYLE, RELIEF_STYLE } from '../../theme/relief';
import { ReliefTone } from '../ui/ReliefTone';
import {
  expandStaggerProgress,
  expandStaggerRevealStyle,
  REVIEW_COLLAPSED_ROW_MIN_HEIGHT,
  REVIEW_COLLAPSED_TITLE_LINE_HEIGHT,
  REVIEW_EXPAND_CARD_SIZE_RANGE,
  REVIEW_EXPAND_CHEVRON_RANGE,
  REVIEW_EXPAND_COLLAPSED_CHEVRON_RANGE,
  REVIEW_EXPAND_COLLAPSED_TITLE_RANGE,
  REVIEW_EXPAND_DETAIL_RANGE,
  REVIEW_EXPAND_REVEAL_PX,
  REVIEW_EXPAND_SHELL_RANGE,
  REVIEW_EXPAND_TITLE_RANGE,
  REVIEW_SWIPE_EASE,
  REVIEW_SWIPE_ENTER_MS,
  REVIEW_SWIPE_EXIT_MS,
} from './reviewAccordionSwipeMotion';
import { useReviewAccordionExpandProgress } from './useReviewAccordionExpandProgress';

export type ReviewChecklistAccordionTintStyles = {
  reviewItem: { backgroundColor: string; borderColor: string };
  priorityMeta: { backgroundColor: string; borderColor: string };
  stepBadge: { backgroundColor: string; borderColor: string };
  itemIndex: { color: string };
  chipActive: { backgroundColor: string; borderColor: string };
  /** Text and band colors for a card filled with a deck color. */
  face?: ReviewFaceColors;
};

export type ReviewChecklistAccordionTone = 'flagged' | 'approved';

type ReviewChecklistAccordionItemProps = {
  card: Card;
  itemNumber: number;
  isExpanded: boolean;
  isReducedMotion: boolean;
  tintStyles: ReviewChecklistAccordionTintStyles;
  tone?: ReviewChecklistAccordionTone;
  showApprovedBadge?: boolean;
  onExpandStart?: (cardId: string) => void;
  onPress: (cardId: string) => void;
  testIDPrefix?: 'review-item' | 'review-checklist-row' | 'review-expand-motion-row';
};

export const ReviewChecklistAccordionItem = React.memo(function ReviewChecklistAccordionItem({
  card,
  itemNumber,
  isExpanded,
  isReducedMotion,
  tintStyles,
  tone = 'flagged',
  showApprovedBadge = false,
  onExpandStart,
  onPress,
  testIDPrefix = 'review-item',
}: ReviewChecklistAccordionItemProps) {
  const { t } = useLocale();
  const isApprovedTone = tone === 'approved';
  const handleExpandStart = useCallback(() => {
    onExpandStart?.(card.id);
  }, [card.id, onExpandStart]);
  const { progress, isBodyMounted } = useReviewAccordionExpandProgress(isExpanded, isReducedMotion, {
    enterMs: REVIEW_SWIPE_ENTER_MS,
    exitMs: REVIEW_SWIPE_EXIT_MS,
    easing: REVIEW_SWIPE_EASE,
    onExpandStart: handleExpandStart,
  });
  const face = tintStyles.face;
  const titleColor = face ? { color: face.title } : null;
  const chevronColor = face?.title ?? COLORS.textSecondary;
  const collapsedBackgroundColor = tintStyles.reviewItem.backgroundColor;
  const collapsedBorderColor = tintStyles.reviewItem.borderColor;
  const expandedBackgroundColor = tintStyles.chipActive.backgroundColor;
  const expandedBorderColor = tintStyles.chipActive.borderColor;
  const collapsedCardHeight = useSharedValue(
    REVIEW_COLLAPSED_ROW_MIN_HEIGHT + SPACING.lg * 2
  );
  const expandedCardHeight = useSharedValue(
    REVIEW_COLLAPSED_ROW_MIN_HEIGHT + SPACING.lg + SPACING.xl
  );
  const cardNumberText = String(itemNumber).padStart(2, '0');
  const rowTestID = `${testIDPrefix}-${card.id}`;
  const detailsTestID = `${testIDPrefix}-details-${card.id}`;
  const isTransitioning = isBodyMounted || isExpanded;
  const revealPx = REVIEW_EXPAND_REVEAL_PX;
  const handlePress = useCallback(() => {
    if (!isExpanded && isReducedMotion) {
      handleExpandStart();
    }

    onPress(card.id);
  }, [handleExpandStart, isExpanded, isReducedMotion, onPress]);

  const handleContentLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const isCollapsing = !isExpanded && isBodyMounted;
      if (isCollapsing) {
        return;
      }

      const contentHeight = event.nativeEvent.layout.height;
      if (contentHeight <= 0) {
        return;
      }

      const paddingTop = SPACING.lg;
      const paddingBottom = isExpanded ? SPACING.xl : SPACING.lg;
      const totalHeight = contentHeight + paddingTop + paddingBottom;

      if (isExpanded && isBodyMounted) {
        expandedCardHeight.value = totalHeight;
        return;
      }

      // Only measure collapsed height when fully collapsed — never while expanding
      // (isExpanded=true + isBodyMounted=false still has expanded-sized layout on web).
      if (!isBodyMounted && !isExpanded) {
        collapsedCardHeight.value = totalHeight;
      }
    },
    [collapsedCardHeight, expandedCardHeight, isBodyMounted, isExpanded]
  );

  const collapsedTitleStyle = useAnimatedStyle(() => {
    const slice = expandStaggerProgress(progress.value, REVIEW_EXPAND_COLLAPSED_TITLE_RANGE);
    return { opacity: interpolate(slice, [0, 1], [1, 0], Extrapolation.CLAMP) };
  });

  const titleStyle = useAnimatedStyle(() => {
    const slice = expandStaggerProgress(progress.value, REVIEW_EXPAND_TITLE_RANGE);
    return expandStaggerRevealStyle(slice, revealPx);
  });

  const detailStyle = useAnimatedStyle(() => {
    const slice = expandStaggerProgress(progress.value, REVIEW_EXPAND_DETAIL_RANGE);
    return expandStaggerRevealStyle(slice, revealPx + 2);
  });

  const collapsedChevronStyle = useAnimatedStyle(() => {
    const slice = expandStaggerProgress(progress.value, REVIEW_EXPAND_COLLAPSED_CHEVRON_RANGE);
    return { opacity: interpolate(slice, [0, 1], [1, 0], Extrapolation.CLAMP) };
  });

  const expandedChevronStyle = useAnimatedStyle(() => {
    const slice = expandStaggerProgress(progress.value, REVIEW_EXPAND_CHEVRON_RANGE);
    return {
      opacity: slice,
      transform: [{ rotate: `${interpolate(slice, [0, 1], [0, 90], Extrapolation.CLAMP)}deg` }],
    };
  });

  const shellStyle = useAnimatedStyle(() => {
    const slice = expandStaggerProgress(progress.value, REVIEW_EXPAND_SHELL_RANGE);
    return {
      backgroundColor: interpolateColor(
        slice,
        [0, 1],
        [collapsedBackgroundColor, expandedBackgroundColor]
      ),
      borderColor: interpolateColor(slice, [0, 1], [collapsedBorderColor, expandedBorderColor]),
    };
  });

  const cardSizeStyle = useAnimatedStyle(() => {
    if (isReducedMotion) {
      return {};
    }

    const sizeProgress = expandStaggerProgress(progress.value, REVIEW_EXPAND_CARD_SIZE_RANGE);
    const fromHeight = collapsedCardHeight.value;
    const toHeight = Math.max(expandedCardHeight.value, fromHeight);

    return {
      height: interpolate(sizeProgress, [0, 1], [fromHeight, toHeight], Extrapolation.CLAMP),
      paddingBottom: interpolate(sizeProgress, [0, 1], [SPACING.lg, SPACING.xl], Extrapolation.CLAMP),
      overflow: 'hidden' as const,
    };
  });

  return (
    <Pressable
      onPress={handlePress}
      style={styles.pressable}
      hitSlop={12}
      accessibilityRole="button"
      accessibilityState={{ expanded: isExpanded }}
      accessibilityLabel={
        isExpanded
          ? t('review.item.collapseA11y', { title: card.tituloAcao })
          : t('review.item.expandA11y', { title: card.tituloAcao })
      }
      accessibilityHint={
        isExpanded ? t('review.item.collapseHint') : t('review.item.expandHint')
      }
      testID={rowTestID}
    >
      {({ pressed }) => (
      <Animated.View
        style={[
          styles.row,
          shellStyle,
          isReducedMotion
            ? { paddingBottom: isExpanded ? SPACING.xl : SPACING.lg }
            : cardSizeStyle,
          pressed ? RELIEF_PRESSED_STYLE : null,
        ]}
      >
      <ReliefTone
        color={face?.tone ?? COLORS.surfaceShade}
        highlightColor={face?.highlight}
        radius={RADII.prompt}
      />
      <View style={styles.contentShell} onLayout={handleContentLayout}>
        <View style={styles.headerRow}>
          <View style={styles.rowIndexColumn}>
            <Text style={[styles.rowIndex, isApprovedTone ? styles.rowIndexApproved : tintStyles.itemIndex, titleColor]}>
              {cardNumberText}
            </Text>
          </View>

          <View style={styles.headerMain}>
            {!isExpanded || isBodyMounted ? (
              <Animated.View
                style={[
                  styles.collapsedTitleShell,
                  isTransitioning ? collapsedTitleStyle : null,
                  isExpanded ? styles.titleOverlay : null,
                ]}
                pointerEvents={isExpanded ? 'none' : 'auto'}
              >
                <Text
                  style={[styles.rowTitle, isApprovedTone ? styles.rowTitleApproved : null, titleColor]}
                  numberOfLines={2}
                >
                  {card.tituloAcao}
                </Text>
                {showApprovedBadge && isApprovedTone && !isExpanded ? (
                  <View
                    style={[styles.approvedBadge, tintStyles.priorityMeta]}
                    testID={`${rowTestID}-approved-badge`}
                    accessibilityLabel={t('review.item.approvedBadge')}
                    accessibilityRole="image"
                  >
                    <Svg accessible={false} width={12} height={12} viewBox="0 0 16 16">
                      <Path
                        d="M3.5 8.5 6.7 11.3 12.5 5.5"
                        fill="none"
                        stroke={COLORS.textSecondary}
                        strokeWidth={1.8}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </Svg>
                  </View>
                ) : null}
              </Animated.View>
            ) : null}

            {isBodyMounted ? (
              <Animated.View style={titleStyle}>
                <Text style={[styles.expandedTitle, isApprovedTone ? styles.expandedTitleApproved : null, titleColor]}>
                  {card.tituloAcao}
                </Text>
              </Animated.View>
            ) : null}

            {isBodyMounted ? (
              <Animated.View style={detailStyle}>
                <ReviewFlaggedItemExpandedContent
                  card={card}
                  stepBadgeTintStyle={tintStyles.stepBadge}
                  face={face}
                  testID={detailsTestID}
                  tone={tone}
                />
              </Animated.View>
            ) : null}
          </View>

          <View style={styles.chevronSlot}>
            {!isExpanded || isBodyMounted ? (
              <Animated.View style={collapsedChevronStyle}>
                <Svg accessible={false} width={16} height={16} viewBox="0 0 16 16">
                  <Path
                    d="M6 3.5 10.5 8 6 12.5"
                    fill="none"
                    stroke={chevronColor}
                    strokeWidth={1.8}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </Svg>
              </Animated.View>
            ) : null}
            {isBodyMounted ? (
              <Animated.View style={[styles.swipeExpandedChevron, expandedChevronStyle]}>
                <Svg accessible={false} width={16} height={16} viewBox="0 0 16 16">
                  <Path
                    d="M6 3.5 10.5 8 6 12.5"
                    fill="none"
                    stroke={chevronColor}
                    strokeWidth={1.8}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </Svg>
              </Animated.View>
            ) : null}
          </View>
        </View>
      </View>
      </Animated.View>
      )}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  pressable: {
    width: '100%',
  },
  row: {
    ...RELIEF_STYLE,
    borderRadius: RADII.prompt,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    overflow: 'hidden',
  },
  contentShell: {
    width: '100%',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
    width: '100%',
  },
  rowIndexColumn: {
    minWidth: 22,
    marginTop: 2,
  },
  rowIndex: {
    fontSize: TYPE_SCALE.xs,
    fontFamily: FONT_FAMILIES.semibold,
    fontWeight: FONT_WEIGHT.semibold,
    letterSpacing: 1.2,
  },
  rowIndexApproved: {
    color: COLORS.textSecondary,
  },
  headerMain: {
    flex: 1,
    minWidth: 0,
    gap: SPACING.sm,
  },
  collapsedTitleShell: {
    width: '100%',
  },
  titleOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
  },
  rowTitle: {
    fontSize: TYPE_SCALE.body,
    lineHeight: REVIEW_COLLAPSED_TITLE_LINE_HEIGHT,
    color: COLORS.ink,
    fontFamily: FONT_FAMILIES.semibold,
    fontWeight: FONT_WEIGHT.semibold,
  },
  rowTitleApproved: {
    color: COLORS.textSecondary,
  },
  approvedBadge: {
    alignSelf: 'flex-start',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.xs,
    borderRadius: RADII.pill,
    borderWidth: 1,
    width: 24,
    height: 24,
  },
  expandedTitle: {
    fontSize: 21,
    lineHeight: 30,
    color: COLORS.ink,
    fontFamily: FONT_FAMILIES.semibold,
    fontWeight: FONT_WEIGHT.semibold,
  },
  expandedTitleApproved: {
    color: COLORS.textSecondary,
    fontSize: 20,
    lineHeight: 27,
  },
  chevronSlot: {
    marginTop: 5,
    position: 'relative',
    minWidth: 16,
    minHeight: 16,
  },
  swipeExpandedChevron: {
    position: 'absolute',
    right: 0,
    top: 0,
  },
});
