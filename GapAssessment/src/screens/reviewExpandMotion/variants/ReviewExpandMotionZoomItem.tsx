import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { Extrapolation, interpolate, useAnimatedStyle } from 'react-native-reanimated';
import { ReviewFlaggedItemExpandedContent } from '../../../components/review/ReviewFlaggedItemExpandedContent';
import { useLocale } from '../../../i18n/LocaleContext';
import { ReviewExpandMotionChevron } from '../ReviewExpandMotionChevron';
import type { ReviewExpandMotionItemProps } from '../reviewExpandMotionItemProps';
import { reviewExpandMotionStyles as styles } from '../reviewExpandMotionStyles';
import { useReviewExpandProgress } from '../useReviewExpandProgress';

export const ReviewExpandMotionZoomItem = React.memo(function ReviewExpandMotionZoomItem({
  card,
  itemNumber,
  isExpanded,
  isReducedMotion,
  tintStyles,
  onPress,
  testIDPrefix = 'review-expand-motion-row',
}: ReviewExpandMotionItemProps) {
  const { t } = useLocale();
  const { progress, isBodyMounted } = useReviewExpandProgress(isExpanded, isReducedMotion);
  const cardNumberText = String(itemNumber).padStart(2, '0');

  const shellStyle = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(progress.value, [0, 1], [1, 1.04], Extrapolation.CLAMP) }],
  }));

  const collapsedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.3], [1, 0], Extrapolation.CLAMP),
    transform: [{ scale: interpolate(progress.value, [0, 1], [1, 0.88], Extrapolation.CLAMP) }],
  }));

  const expandedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0.08, 0.4, 1], [0, 0.55, 1], Extrapolation.CLAMP),
    transform: [{ scale: interpolate(progress.value, [0, 1], [0.78, 1], Extrapolation.CLAMP) }],
  }));

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${interpolate(progress.value, [0, 1], [0, 90], Extrapolation.CLAMP)}deg` }],
    opacity: interpolate(progress.value, [0, 0.2], [1, 0.35], Extrapolation.CLAMP),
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
          ? t('review.item.collapseA11y', { title: card.tituloAcao })
          : t('review.item.expandA11y', { title: card.tituloAcao })
      }
      accessibilityHint={isExpanded ? t('review.item.collapseHint') : t('review.item.expandHint')}
      testID={`${testIDPrefix}-${card.id}`}
    >
      <Animated.View style={[styles.contentShell, shellStyle]}>
        {!isExpanded || isBodyMounted ? (
          <Animated.View style={[styles.collapsedRow, isExpanded ? collapsedStyle : null]} pointerEvents={isExpanded ? 'none' : 'auto'}>
            <View style={styles.rowLeading}>
              <Text style={[styles.rowIndex, tintStyles.itemIndex]}>{cardNumberText}</Text>
              <Text style={styles.rowTitle} numberOfLines={2}>
                {card.tituloAcao}
              </Text>
            </View>
            <ReviewExpandMotionChevron style={chevronStyle} />
          </Animated.View>
        ) : null}

        {isBodyMounted ? (
          <Animated.View style={[styles.expandedSection, expandedStyle]}>
            <View style={styles.expandedTitleRow}>
              <Text style={[styles.rowIndex, tintStyles.itemIndex]}>{cardNumberText}</Text>
              <Text style={styles.expandedTitle}>{card.tituloAcao}</Text>
            </View>
            <ReviewFlaggedItemExpandedContent
              card={card}
              stepBadgeTintStyle={tintStyles.stepBadge}
              testID={`${testIDPrefix}-details-${card.id}`}
            />
          </Animated.View>
        ) : null}
      </Animated.View>
    </Pressable>
  );
});
