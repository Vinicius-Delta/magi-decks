import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SPACING } from '../../theme/tokens';
import { ReviewExpandMotionAccordionItem } from './ReviewExpandMotionAccordionItem';
import { ReviewExpandMotionHeaderMorphItem } from './ReviewExpandMotionHeaderMorphItem';
import type { ReviewExpandMotionVariantId } from './reviewExpandMotionTypes';
import type { ReviewLayoutProps } from '../reviewLayouts/reviewLayoutTypes';

type ReviewExpandMotionLayoutProps = ReviewLayoutProps & {
  variantId: ReviewExpandMotionVariantId;
  amplifyPreview?: boolean;
};

export function ReviewExpandMotionLayout({
  cards,
  tintStyles,
  isReducedMotion,
  variantId,
  amplifyPreview = true,
}: ReviewExpandMotionLayoutProps) {
  const [expandedId, setExpandedId] = useState<string | null>(cards[0]?.id ?? null);

  const handleToggle = useCallback((cardId: string) => {
    setExpandedId((current) => (current === cardId ? null : cardId));
  }, []);

  return (
    <View style={styles.root} testID="review-expand-motion-layout">
      <ScrollView style={styles.listScroll} showsVerticalScrollIndicator={false}>
        <View style={styles.list}>
          {cards.map((card, index) => {
            const isExpanded = expandedId === card.id;

            if (variantId === 'header-morph') {
              return (
                <ReviewExpandMotionHeaderMorphItem
                  key={card.id}
                  card={card}
                  itemNumber={index + 1}
                  isExpanded={isExpanded}
                  isReducedMotion={isReducedMotion}
                  amplifyPreview={amplifyPreview}
                  tintStyles={tintStyles}
                  onPress={handleToggle}
                />
              );
            }

            return (
              <ReviewExpandMotionAccordionItem
                key={card.id}
                card={card}
                itemNumber={index + 1}
                variantId={variantId}
                isExpanded={isExpanded}
                isReducedMotion={isReducedMotion}
                amplifyPreview={amplifyPreview}
                tintStyles={tintStyles}
                onPress={handleToggle}
              />
            );
          })}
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
