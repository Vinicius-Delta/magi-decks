import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { ReviewChecklistAccordionItem } from '../../../components/review/ReviewChecklistAccordionItem';
import type { ReviewLayoutProps } from '../reviewLayoutTypes';
import { SPACING } from '../../../theme/tokens';

export function ChecklistAccordionLayout({ cards, tintStyles, isReducedMotion }: ReviewLayoutProps) {
  const [expandedId, setExpandedId] = useState<string | null>(cards[0]?.id ?? null);

  const handleToggle = useCallback((cardId: string) => {
    setExpandedId((current) => (current === cardId ? null : cardId));
  }, []);

  return (
    <View style={styles.root} testID="review-layout-checklist-accordion">
      <ScrollView style={styles.listScroll} showsVerticalScrollIndicator={false}>
        <View style={styles.list}>
          {cards.map((card, index) => (
            <ReviewChecklistAccordionItem
              key={card.id}
              card={card}
              itemNumber={index + 1}
              isExpanded={expandedId === card.id}
              isReducedMotion={isReducedMotion}
              tintStyles={tintStyles}
              onPress={handleToggle}
              testIDPrefix="review-checklist-row"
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
