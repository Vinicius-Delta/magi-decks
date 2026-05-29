import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import type { ReviewChecklistAccordionTintStyles } from '../../components/review/ReviewChecklistAccordionItem';
import { ReviewFlaggedItemExpandedContent } from '../../components/review/ReviewFlaggedItemExpandedContent';
import { ReviewFlaggedItemMeta } from '../../components/review/ReviewFlaggedItemMeta';
import { useLocale } from '../../i18n/LocaleContext';
import type { Card } from '../../types';
import { COLORS, FONT_FAMILIES, FONT_WEIGHT, RADII, SPACING, TYPE_SCALE } from '../../theme/tokens';
import {
  REVIEW_EXPAND_MOTION_EASE,
  getReviewExpandMotionTiming,
} from './reviewExpandMotionPresets';

type ReviewExpandMotionHeaderMorphItemProps = {
  card: Card;
  itemNumber: number;
  isExpanded: boolean;
  isReducedMotion: boolean;
  amplifyPreview?: boolean;
  tintStyles: ReviewChecklistAccordionTintStyles;
  onPress: (cardId: string) => void;
  testIDPrefix?: string;
};

export const ReviewExpandMotionHeaderMorphItem = React.memo(function ReviewExpandMotionHeaderMorphItem({
  card,
  itemNumber,
  isExpanded,
  isReducedMotion,
  amplifyPreview = false,
  tintStyles,
  onPress,
  testIDPrefix = 'review-expand-motion-row',
}: ReviewExpandMotionHeaderMorphItemProps) {
  const { t } = useLocale();
  const timing = useMemo(() => getReviewExpandMotionTiming(amplifyPreview), [amplifyPreview]);
  const expandProgress = useSharedValue(isExpanded ? 1 : 0);
  const [isDetailMounted, setIsDetailMounted] = useState(isExpanded);
  const cardNumberText = String(itemNumber).padStart(2, '0');
  const rowTestID = `${testIDPrefix}-${card.id}`;
  const detailsTestID = `${testIDPrefix}-details-${card.id}`;
  const detailSlideFrom = amplifyPreview ? 16 : 6;
  const metaFadeStart = amplifyPreview ? 0.2 : 0.35;

  useEffect(() => {
    if (isReducedMotion) {
      setIsDetailMounted(isExpanded);
      expandProgress.value = isExpanded ? 1 : 0;
      return;
    }

    if (isExpanded) {
      setIsDetailMounted(true);
    }

    expandProgress.value = withTiming(
      isExpanded ? 1 : 0,
      { duration: isExpanded ? timing.enterMs : timing.exitMs, easing: REVIEW_EXPAND_MOTION_EASE },
      (finished) => {
        if (finished && !isExpanded) {
          runOnJS(setIsDetailMounted)(false);
        }
      }
    );
  }, [expandProgress, isExpanded, isReducedMotion, timing.enterMs, timing.exitMs]);

  const metaStyle = useAnimatedStyle(() => ({
    opacity: interpolate(expandProgress.value, [0, metaFadeStart, 1], [0, 0.55, 1], Extrapolation.CLAMP),
    transform: amplifyPreview
      ? [{ translateY: interpolate(expandProgress.value, [0, 1], [8, 0], Extrapolation.CLAMP) }]
      : [],
  }));

  const compactTitleStyle = useAnimatedStyle(() => ({
    opacity: interpolate(expandProgress.value, [0, 0.35], [1, 0], Extrapolation.CLAMP),
  }));

  const expandedTitleStyle = useAnimatedStyle(() => ({
    opacity: interpolate(expandProgress.value, [0.15, 0.45, 1], [0, 0.6, 1], Extrapolation.CLAMP),
    transform: amplifyPreview
      ? [{ translateY: interpolate(expandProgress.value, [0.15, 1], [6, 0], Extrapolation.CLAMP) }]
      : [],
  }));

  const detailStyle = useAnimatedStyle(() => ({
    opacity: interpolate(expandProgress.value, [0.15, 0.35, 1], [0, 0.55, 1], Extrapolation.CLAMP),
    transform: [
      { translateY: interpolate(expandProgress.value, [0.15, 1], [detailSlideFrom, 0], Extrapolation.CLAMP) },
    ],
  }));

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [
      { rotate: `${interpolate(expandProgress.value, [0, 1], [0, 90], Extrapolation.CLAMP)}deg` },
    ],
  }));

  return (
    <Pressable
      onPress={() => onPress(card.id)}
      style={({ pressed }) => [
        styles.row,
        tintStyles.reviewItem,
        isExpanded ? tintStyles.chipActive : null,
        isExpanded ? styles.rowExpanded : styles.rowCollapsed,
        pressed && styles.pressed,
      ]}
      hitSlop={12}
      accessibilityRole="button"
      accessibilityState={{ expanded: isExpanded }}
      accessibilityLabel={
        isExpanded
          ? t('review.item.collapseA11y', { title: card.affirmacao })
          : t('review.item.expandA11y', { title: card.affirmacao })
      }
      accessibilityHint={
        isExpanded ? t('review.item.collapseHint') : t('review.item.expandHint')
      }
      testID={rowTestID}
    >
      <View style={styles.contentShell}>
        {isExpanded || isDetailMounted ? (
          <Animated.View style={metaStyle}>
            <ReviewFlaggedItemMeta
              itemNumber={itemNumber}
              priorityMetaTintStyle={tintStyles.priorityMeta}
              itemIndexTintStyle={tintStyles.itemIndex}
            />
          </Animated.View>
        ) : null}

        <View style={styles.titleRow}>
          <View style={styles.rowLeading}>
            <Text style={[styles.rowIndex, tintStyles.itemIndex]}>{cardNumberText}</Text>
            <View style={styles.titleStack}>
              <Animated.Text
                style={[styles.rowTitle, compactTitleStyle]}
                numberOfLines={2}
              >
                {card.affirmacao}
              </Animated.Text>
              <Animated.Text
                style={[styles.expandedTitle, expandedTitleStyle, styles.expandedTitleOverlay]}
                numberOfLines={amplifyPreview ? undefined : 4}
              >
                {card.affirmacao}
              </Animated.Text>
            </View>
          </View>
          <Animated.View style={chevronStyle}>
            <Svg accessible={false} width={16} height={16} viewBox="0 0 16 16">
              <Path
                d="M6 3.5 10.5 8 6 12.5"
                fill="none"
                stroke={COLORS.textSecondary}
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          </Animated.View>
        </View>

        {isDetailMounted ? (
          <Animated.View style={detailStyle}>
            <ReviewFlaggedItemExpandedContent
              card={card}
              stepBadgeTintStyle={tintStyles.stepBadge}
              testID={detailsTestID}
            />
          </Animated.View>
        ) : null}
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    paddingHorizontal: SPACING.lg,
    overflow: 'hidden',
  },
  rowCollapsed: {
    paddingVertical: SPACING.lg,
    minHeight: 72,
  },
  rowExpanded: {
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.xl,
  },
  contentShell: {
    width: '100%',
    gap: SPACING.sm,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: SPACING.md,
    width: '100%',
  },
  rowLeading: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
  },
  titleStack: {
    flex: 1,
    position: 'relative',
  },
  rowIndex: {
    fontSize: TYPE_SCALE.xs,
    fontFamily: FONT_FAMILIES.semibold,
    fontWeight: FONT_WEIGHT.semibold,
    letterSpacing: 1.2,
    marginTop: 2,
  },
  rowTitle: {
    fontSize: TYPE_SCALE.base,
    lineHeight: 22,
    color: COLORS.text,
    fontFamily: FONT_FAMILIES.semibold,
    fontWeight: FONT_WEIGHT.semibold,
  },
  expandedTitle: {
    fontSize: 21,
    lineHeight: 30,
    color: COLORS.text,
    fontFamily: FONT_FAMILIES.semibold,
    fontWeight: FONT_WEIGHT.semibold,
  },
  expandedTitleOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
  },
  pressed: {
    opacity: 0.88,
  },
});
