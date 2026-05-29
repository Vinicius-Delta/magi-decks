import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { useLocale } from '../../i18n/LocaleContext';
import type { Card } from '../../types';
import { COLORS, FONT_FAMILIES, FONT_WEIGHT, RADII, SPACING, TYPE_SCALE } from '../../theme/tokens';
import { ReviewFlaggedItemExpandedContent } from './ReviewFlaggedItemExpandedContent';
import { ReviewFlaggedItemMeta } from './ReviewFlaggedItemMeta';

const REVIEW_EASE = Easing.bezier(0.22, 1, 0.36, 1);
const REVIEW_ENTER_MS = 220;
const REVIEW_EXIT_MS = 160;

export type ReviewChecklistAccordionTintStyles = {
  reviewItem: { backgroundColor: string; borderColor: string };
  priorityMeta: { backgroundColor: string; borderColor: string };
  stepBadge: { backgroundColor: string; borderColor: string };
  itemIndex: { color: string };
  chipActive: { backgroundColor: string; borderColor: string };
};

type ReviewChecklistAccordionItemProps = {
  card: Card;
  itemNumber: number;
  isExpanded: boolean;
  isReducedMotion: boolean;
  tintStyles: ReviewChecklistAccordionTintStyles;
  onPress: (cardId: string) => void;
  testIDPrefix?: 'review-item' | 'review-checklist-row';
};

export const ReviewChecklistAccordionItem = React.memo(function ReviewChecklistAccordionItem({
  card,
  itemNumber,
  isExpanded,
  isReducedMotion,
  tintStyles,
  onPress,
  testIDPrefix = 'review-item',
}: ReviewChecklistAccordionItemProps) {
  const { t } = useLocale();
  const expandProgress = useSharedValue(isExpanded ? 1 : 0);
  const [isDetailMounted, setIsDetailMounted] = useState(isExpanded);
  const cardNumberText = String(itemNumber).padStart(2, '0');
  const rowTestID = `${testIDPrefix}-${card.id}`;
  const detailsTestID = `${testIDPrefix}-details-${card.id}`;
  const showExpandedBody = isExpanded || isDetailMounted;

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
      { duration: isExpanded ? REVIEW_ENTER_MS : REVIEW_EXIT_MS, easing: REVIEW_EASE },
      (finished) => {
        if (finished && !isExpanded) {
          runOnJS(setIsDetailMounted)(false);
        }
      }
    );
  }, [expandProgress, isExpanded, isReducedMotion]);

  const shellStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(expandProgress.value, [0, 1], [4, 0], Extrapolation.CLAMP),
      },
      {
        scale: interpolate(expandProgress.value, [0, 1], [0.988, 1], Extrapolation.CLAMP),
      },
    ],
  }));

  const collapsedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(expandProgress.value, [0, 0.28], [1, 0], Extrapolation.CLAMP),
    transform: [
      {
        translateY: interpolate(expandProgress.value, [0, 1], [0, -4], Extrapolation.CLAMP),
      },
    ],
  }));

  const expandedSectionStyle = useAnimatedStyle(() => ({
    opacity: interpolate(expandProgress.value, [0, 0.18, 1], [0, 0.55, 1], Extrapolation.CLAMP),
    transform: [
      {
        translateY: interpolate(expandProgress.value, [0, 1], [10, 0], Extrapolation.CLAMP),
      },
      {
        scale: interpolate(expandProgress.value, [0, 1], [0.972, 1], Extrapolation.CLAMP),
      },
    ],
  }));

  const detailStyle = useAnimatedStyle(() => ({
    opacity: interpolate(expandProgress.value, [0.22, 0.45, 1], [0, 0.5, 1], Extrapolation.CLAMP),
    transform: [
      { translateY: interpolate(expandProgress.value, [0.22, 1], [-6, 0], Extrapolation.CLAMP) },
    ],
  }));

  const chevronStyle = useAnimatedStyle(() => ({
    opacity: interpolate(expandProgress.value, [0, 0.2], [1, 0], Extrapolation.CLAMP),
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
      <Animated.View style={[styles.contentShell, shellStyle]}>
        <Animated.View
          style={[
            styles.collapsedRow,
            collapsedStyle,
            isExpanded ? styles.collapsedRowOverlay : null,
          ]}
          pointerEvents={isExpanded ? 'none' : 'auto'}
        >
          <View style={styles.rowLeading}>
            <Text style={[styles.rowIndex, tintStyles.itemIndex]}>{cardNumberText}</Text>
            <Text style={styles.rowTitle} numberOfLines={2}>
              {card.affirmacao}
            </Text>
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
        </Animated.View>

        {showExpandedBody ? (
          <Animated.View style={[styles.expandedSection, expandedSectionStyle]}>
            <View style={styles.itemMetaRow}>
              <ReviewFlaggedItemMeta
                itemNumber={itemNumber}
                priorityMetaTintStyle={tintStyles.priorityMeta}
                itemIndexTintStyle={tintStyles.itemIndex}
              />
            </View>
            <Text style={styles.expandedTitle}>{card.affirmacao}</Text>
            {isDetailMounted ? (
              <Animated.View style={detailStyle}>
                <ReviewFlaggedItemExpandedContent
                  card={card}
                  stepBadgeTintStyle={tintStyles.stepBadge}
                  testID={detailsTestID}
                />
              </Animated.View>
            ) : null}
          </Animated.View>
        ) : null}
      </Animated.View>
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
  collapsedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
    width: '100%',
  },
  collapsedRowOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
  },
  rowLeading: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
  },
  rowIndex: {
    fontSize: TYPE_SCALE.xs,
    fontFamily: FONT_FAMILIES.semibold,
    fontWeight: FONT_WEIGHT.semibold,
    letterSpacing: 1.2,
    marginTop: 2,
  },
  rowTitle: {
    flex: 1,
    fontSize: TYPE_SCALE.base,
    lineHeight: 22,
    color: COLORS.text,
    fontFamily: FONT_FAMILIES.semibold,
    fontWeight: FONT_WEIGHT.semibold,
  },
  expandedSection: {
    gap: SPACING.sm,
    width: '100%',
  },
  itemMetaRow: {
    marginBottom: SPACING.xs,
  },
  expandedTitle: {
    fontSize: 21,
    lineHeight: 30,
    color: COLORS.text,
    fontFamily: FONT_FAMILIES.semibold,
    fontWeight: FONT_WEIGHT.semibold,
  },
  pressed: {
    opacity: 0.88,
  },
});
