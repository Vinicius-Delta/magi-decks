import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SPACING } from '../../theme/tokens';
import type { ReviewLayoutProps } from '../reviewLayouts/reviewLayoutTypes';
import { REVIEW_EXPAND_MOTION_VARIANT_COMPONENTS } from './reviewExpandMotionVariantRegistry';
import type { ReviewExpandMotionVariantId } from './reviewExpandMotionTypes';

type ReviewExpandMotionLayoutProps = ReviewLayoutProps & {
  variantId: ReviewExpandMotionVariantId;
};

export function ReviewExpandMotionLayout({
  cards,
  tintStyles,
  isReducedMotion,
  variantId,
}: ReviewExpandMotionLayoutProps) {
  const [expandedId, setExpandedId] = useState<string | null>(cards[0]?.id ?? null);
  const VariantItem = REVIEW_EXPAND_MOTION_VARIANT_COMPONENTS[variantId];

  const handleToggle = useCallback((cardId: string) => {
    setExpandedId((current) => (current === cardId ? null : cardId));
  }, []);

  return (
    <View style={styles.root} testID="review-expand-motion-layout">
      <ScrollView style={styles.listScroll} showsVerticalScrollIndicator={false}>
        <View style={styles.list}>
          {cards.map((card, index) => (
            <VariantItem
              key={card.id}
              card={card}
              itemNumber={index + 1}
              isExpanded={expandedId === card.id}
              isReducedMotion={isReducedMotion}
              tintStyles={tintStyles}
              onPress={handleToggle}
            />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    minHeight: 0,
  },
  listScroll: {
    flex: 1,
  },
  list: {
    gap: SPACING.sm,
    paddingBottom: SPACING.md,
  },
});
