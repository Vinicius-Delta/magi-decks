import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { Extrapolation, interpolate, useAnimatedStyle } from 'react-native-reanimated';
import { ReviewFlaggedItemExpandedContent } from '../../../components/review/ReviewFlaggedItemExpandedContent';
import { useLocale } from '../../../i18n/LocaleContext';
import { ReviewExpandMotionChevron } from '../ReviewExpandMotionChevron';
import type { ReviewExpandMotionItemProps } from '../reviewExpandMotionItemProps';
import { reviewExpandMotionStyles as styles } from '../reviewExpandMotionStyles';
import { useReviewExpandProgress } from '../useReviewExpandProgress';

export const ReviewExpandMotionSlideSheetItem = React.memo(function ReviewExpandMotionSlideSheetItem({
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

  const collapsedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.35], [1, 0], Extrapolation.CLAMP),
    transform: [{ translateY: interpolate(progress.value, [0, 1], [0, -56], Extrapolation.CLAMP) }],
  }));

  const sheetStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0.1, 0.45, 1], [0, 0.65, 1], Extrapolation.CLAMP),
    transform: [{ translateY: interpolate(progress.value, [0, 1], [72, 0], Extrapolation.CLAMP) }],
  }));

  const chevronStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.25], [1, 0], Extrapolation.CLAMP),
    transform: [{ rotate: `${interpolate(progress.value, [0, 1], [0, 90], Extrapolation.CLAMP)}deg` }],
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
      <View style={styles.contentShell}>
        {!isExpanded || isBodyMounted ? (
          <Animated.View
            style={[styles.collapsedRow, collapsedStyle, isExpanded ? { position: 'absolute', left: 0, right: 0, top: 0 } : null]}
            pointerEvents={isExpanded ? 'none' : 'auto'}
          >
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
          <Animated.View style={[styles.expandedSection, sheetStyle]}>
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
      </View>
    </Pressable>
  );
});
