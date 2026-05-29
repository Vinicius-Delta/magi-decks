import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { Extrapolation, interpolate, useAnimatedStyle } from 'react-native-reanimated';
import { ReviewFlaggedItemExpandedContent } from '../../../components/review/ReviewFlaggedItemExpandedContent';
import { useLocale } from '../../../i18n/LocaleContext';
import { ReviewExpandMotionChevron } from '../ReviewExpandMotionChevron';
import type { ReviewExpandMotionItemProps } from '../reviewExpandMotionItemProps';
import { reviewExpandMotionStyles as styles } from '../reviewExpandMotionStyles';
import { useReviewExpandProgress } from '../useReviewExpandProgress';

export const ReviewExpandMotionUnfoldItem = React.memo(function ReviewExpandMotionUnfoldItem({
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

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${interpolate(progress.value, [0, 1], [0, 90], Extrapolation.CLAMP)}deg` }],
  }));

  const bodyRevealStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.15, 1], [0, 1, 1], Extrapolation.CLAMP),
    transform: [{ scaleY: interpolate(progress.value, [0, 1], [0.02, 1], Extrapolation.CLAMP) }],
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
        <View style={styles.collapsedRow}>
          <View style={styles.rowLeading}>
            <Text style={[styles.rowIndex, tintStyles.itemIndex]}>{cardNumberText}</Text>
            <Text style={styles.rowTitle} numberOfLines={isExpanded ? undefined : 2}>
              {card.affirmacao}
            </Text>
          </View>
          <ReviewExpandMotionChevron style={chevronStyle} />
        </View>

        {isBodyMounted ? (
          <View style={styles.revealClip}>
            <Animated.View style={[styles.revealInner, bodyRevealStyle]}>
              <View style={styles.expandedSection}>
                <ReviewFlaggedItemExpandedContent
                  card={card}
                  stepBadgeTintStyle={tintStyles.stepBadge}
                  testID={`${testIDPrefix}-details-${card.id}`}
                />
              </View>
            </Animated.View>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
});
