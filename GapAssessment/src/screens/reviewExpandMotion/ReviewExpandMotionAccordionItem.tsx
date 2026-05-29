import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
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
  getReviewExpandMotionPreset,
  getReviewExpandMotionTiming,
} from './reviewExpandMotionPresets';
import type { ReviewExpandMotionLayerPreset } from './reviewExpandMotionPresets';
import type { ReviewExpandMotionVariantId } from './reviewExpandMotionTypes';

type ReviewExpandMotionAccordionItemProps = {
  card: Card;
  itemNumber: number;
  variantId: Exclude<ReviewExpandMotionVariantId, 'header-morph'>;
  isExpanded: boolean;
  isReducedMotion: boolean;
  amplifyPreview?: boolean;
  tintStyles: ReviewChecklistAccordionTintStyles;
  onPress: (cardId: string) => void;
  testIDPrefix?: string;
};

function buildLayerStyle(progress: SharedValue<number>, layer: ReviewExpandMotionLayerPreset) {
  'worklet';

  if (!layer.enabled) {
    return {};
  }

  const transforms: { translateY?: number; scale?: number; rotate?: string }[] = [];
  const style: Record<string, unknown> = {};

  if (layer.opacity) {
    style.opacity = interpolate(
      progress.value,
      layer.opacity.input,
      layer.opacity.output,
      Extrapolation.CLAMP
    );
  }

  if (layer.translateY) {
    const input = layer.translateY.input ?? [0, 1];
    transforms.push({
      translateY: interpolate(
        progress.value,
        input,
        [layer.translateY.from, layer.translateY.to],
        Extrapolation.CLAMP
      ),
    });
  }

  if (layer.scale) {
    transforms.push({
      scale: interpolate(
        progress.value,
        [0, 1],
        [layer.scale.from, layer.scale.to],
        Extrapolation.CLAMP
      ),
    });
  }

  if (layer.rotate) {
    transforms.push({
      rotate: `${interpolate(progress.value, [0, 1], [0, 90], Extrapolation.CLAMP)}deg`,
    });
  }

  if (transforms.length > 0) {
    style.transform = transforms;
  }

  return style;
}

export const ReviewExpandMotionAccordionItem = React.memo(function ReviewExpandMotionAccordionItem({
  card,
  itemNumber,
  variantId,
  isExpanded,
  isReducedMotion,
  amplifyPreview = false,
  tintStyles,
  onPress,
  testIDPrefix = 'review-expand-motion-row',
}: ReviewExpandMotionAccordionItemProps) {
  const { t } = useLocale();
  const preset = useMemo(
    () => getReviewExpandMotionPreset(variantId, { amplified: amplifyPreview })!,
    [amplifyPreview, variantId]
  );
  const timing = useMemo(() => getReviewExpandMotionTiming(amplifyPreview), [amplifyPreview]);
  const expandProgress = useSharedValue(isExpanded ? 1 : 0);
  const [isDetailMounted, setIsDetailMounted] = useState(isExpanded);
  const cardNumberText = String(itemNumber).padStart(2, '0');
  const rowTestID = `${testIDPrefix}-${card.id}`;
  const detailsTestID = `${testIDPrefix}-details-${card.id}`;
  const showExpandedBody = isExpanded || isDetailMounted;
  const showCollapsedLayer = !isExpanded || isDetailMounted;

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
      {
        duration: isExpanded ? timing.enterMs : timing.exitMs,
        easing: REVIEW_EXPAND_MOTION_EASE,
      },
      (finished) => {
        if (finished && !isExpanded) {
          runOnJS(setIsDetailMounted)(false);
        }
      }
    );
  }, [expandProgress, isExpanded, isReducedMotion, timing.enterMs, timing.exitMs]);

  const shellStyle = useAnimatedStyle(() => buildLayerStyle(expandProgress, preset.shell));
  const collapsedStyle = useAnimatedStyle(() => buildLayerStyle(expandProgress, preset.collapsed));
  const expandedSectionStyle = useAnimatedStyle(() =>
    buildLayerStyle(expandProgress, preset.expandedSection)
  );
  const detailStyle = useAnimatedStyle(() => buildLayerStyle(expandProgress, preset.detail));
  const chevronStyle = useAnimatedStyle(() => buildLayerStyle(expandProgress, preset.chevron));

  const renderCollapsedRow = () => (
    <Animated.View
      style={[
        styles.collapsedRow,
        preset.collapsed.enabled ? collapsedStyle : null,
        isExpanded && preset.useCollapsedOverlay ? styles.collapsedRowOverlay : null,
      ]}
      pointerEvents={isExpanded ? 'none' : 'auto'}
    >
      <View style={styles.rowLeading}>
        <Text style={[styles.rowIndex, tintStyles.itemIndex]}>{cardNumberText}</Text>
        <Text style={styles.rowTitle} numberOfLines={2}>
          {card.affirmacao}
        </Text>
      </View>
      <Animated.View style={preset.chevron.enabled ? chevronStyle : undefined}>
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
  );

  const renderExpandedSection = () => (
    <Animated.View
      style={[
        styles.expandedSection,
        preset.expandedSection.enabled ? expandedSectionStyle : null,
      ]}
    >
      <View style={styles.itemMetaRow}>
        <ReviewFlaggedItemMeta
          itemNumber={itemNumber}
          priorityMetaTintStyle={tintStyles.priorityMeta}
          itemIndexTintStyle={tintStyles.itemIndex}
        />
      </View>
      <Text style={styles.expandedTitle}>{card.affirmacao}</Text>
      {isDetailMounted ? (
        <Animated.View style={preset.detail.enabled ? detailStyle : undefined}>
          <ReviewFlaggedItemExpandedContent
            card={card}
            stepBadgeTintStyle={tintStyles.stepBadge}
            testID={detailsTestID}
          />
        </Animated.View>
      ) : null}
    </Animated.View>
  );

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
        {showCollapsedLayer ? renderCollapsedRow() : null}
        {showExpandedBody ? renderExpandedSection() : null}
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
