import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { ReviewFlaggedItemExpandedContent } from '../../../components/review/ReviewFlaggedItemExpandedContent';
import { useLocale } from '../../../i18n/LocaleContext';
import { ReviewExpandMotionChevron } from '../ReviewExpandMotionChevron';
import type { ReviewExpandMotionItemProps } from '../reviewExpandMotionItemProps';
import {
  REVIEW_EXPAND_MOTION_EASE,
  REVIEW_EXPAND_MOTION_ENTER_MS,
  REVIEW_EXPAND_MOTION_EXIT_MS,
  REVIEW_EXPAND_MOTION_STAGGER_STEP_MS,
} from '../reviewExpandMotionShared';
import { reviewExpandMotionStyles as styles } from '../reviewExpandMotionStyles';

function layerStyle(progress: SharedValue<number>, slideFrom: number) {
  'worklet';
  return {
    opacity: interpolate(progress.value, [0, 0.35, 1], [0, 0.7, 1], Extrapolation.CLAMP),
    transform: [{ translateY: interpolate(progress.value, [0, 1], [slideFrom, 0], Extrapolation.CLAMP) }],
  };
}

export const ReviewExpandMotionStaggerItem = React.memo(function ReviewExpandMotionStaggerItem({
  card,
  itemNumber,
  isExpanded,
  isReducedMotion,
  tintStyles,
  onPress,
  testIDPrefix = 'review-expand-motion-row',
}: ReviewExpandMotionItemProps) {
  const { t } = useLocale();
  const titleProgress = useSharedValue(isExpanded ? 1 : 0);
  const detailProgress = useSharedValue(isExpanded ? 1 : 0);
  const chevronProgress = useSharedValue(isExpanded ? 1 : 0);
  const [isBodyMounted, setIsBodyMounted] = useState(isExpanded);
  const cardNumberText = String(itemNumber).padStart(2, '0');

  useEffect(() => {
    if (isReducedMotion) {
      setIsBodyMounted(isExpanded);
      titleProgress.value = isExpanded ? 1 : 0;
      detailProgress.value = isExpanded ? 1 : 0;
      chevronProgress.value = isExpanded ? 1 : 0;
      return;
    }

    if (isExpanded) {
      setIsBodyMounted(true);
      chevronProgress.value = withTiming(1, {
        duration: REVIEW_EXPAND_MOTION_ENTER_MS,
        easing: REVIEW_EXPAND_MOTION_EASE,
      });
      titleProgress.value = withTiming(1, {
        duration: REVIEW_EXPAND_MOTION_ENTER_MS,
        easing: REVIEW_EXPAND_MOTION_EASE,
      });
      detailProgress.value = withDelay(
        REVIEW_EXPAND_MOTION_STAGGER_STEP_MS,
        withTiming(1, { duration: REVIEW_EXPAND_MOTION_ENTER_MS, easing: REVIEW_EXPAND_MOTION_EASE })
      );
      return;
    }

    chevronProgress.value = withTiming(0, {
      duration: REVIEW_EXPAND_MOTION_EXIT_MS,
      easing: REVIEW_EXPAND_MOTION_EASE,
    });
    titleProgress.value = withTiming(0, {
      duration: REVIEW_EXPAND_MOTION_EXIT_MS,
      easing: REVIEW_EXPAND_MOTION_EASE,
    });
    detailProgress.value = withTiming(
      0,
      { duration: REVIEW_EXPAND_MOTION_EXIT_MS, easing: REVIEW_EXPAND_MOTION_EASE },
      (finished) => {
        if (finished) {
          runOnJS(setIsBodyMounted)(false);
        }
      }
    );
  }, [chevronProgress, detailProgress, isExpanded, isReducedMotion, titleProgress]);

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${interpolate(chevronProgress.value, [0, 1], [0, 90], Extrapolation.CLAMP)}deg` }],
  }));

  const titleStyle = useAnimatedStyle(() => layerStyle(titleProgress, 28));
  const detailStyle = useAnimatedStyle(() => layerStyle(detailProgress, 36));

  const collapsedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(titleProgress.value, [0, 0.2], [1, 0], Extrapolation.CLAMP),
    transform: [{ translateY: interpolate(titleProgress.value, [0, 1], [0, -12], Extrapolation.CLAMP) }],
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
      accessibilityHint={isExpanded ? t('review.item.collapseHint') : t('review.item.expandHint')}
      testID={`${testIDPrefix}-${card.id}`}
    >
      <View style={styles.contentShell}>
        {!isExpanded || isBodyMounted ? (
          <Animated.View style={[styles.collapsedRow, !isExpanded ? null : collapsedStyle]} pointerEvents={isExpanded ? 'none' : 'auto'}>
            <View style={styles.rowLeading}>
              <Text style={[styles.rowIndex, tintStyles.itemIndex]}>{cardNumberText}</Text>
              <Text style={styles.rowTitle} numberOfLines={2}>
                {card.affirmacao}
              </Text>
            </View>
            <ReviewExpandMotionChevron style={chevronStyle} />
          </Animated.View>
        ) : null}

        {isBodyMounted ? (
          <View style={styles.expandedSection}>
            <View style={styles.expandedTitleRow}>
              <Text style={[styles.rowIndex, tintStyles.itemIndex]}>{cardNumberText}</Text>
              <Animated.Text style={[styles.expandedTitle, titleStyle]}>{card.affirmacao}</Animated.Text>
            </View>
            <Animated.View style={detailStyle}>
              <ReviewFlaggedItemExpandedContent
                card={card}
                stepBadgeTintStyle={tintStyles.stepBadge}
                testID={`${testIDPrefix}-details-${card.id}`}
              />
            </Animated.View>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
});
