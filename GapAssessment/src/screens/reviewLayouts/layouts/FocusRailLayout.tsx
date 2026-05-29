import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ReviewPreviewItemContent, ReviewPreviewItemMeta } from '../ReviewPreviewItemContent';
import type { ReviewLayoutProps } from '../reviewLayoutTypes';
import { COLORS, FONT_FAMILIES, FONT_WEIGHT, RADII, SPACING, TYPE_SCALE } from '../../../theme/tokens';

export function FocusRailLayout({ cards, tintStyles }: ReviewLayoutProps) {
  const [activeId, setActiveId] = useState(cards[0]?.id ?? '');
  const activeCard = cards.find((card) => card.id === activeId) ?? cards[0];
  const activeIndex = cards.findIndex((card) => card.id === activeId);

  if (!activeCard) {
    return null;
  }

  return (
    <View style={styles.root} testID="review-layout-focus-rail">
      <View style={[styles.focusPanel, tintStyles.reviewItem]}>
        <View style={styles.itemMetaRow}>
          <ReviewPreviewItemMeta
            itemNumber={activeIndex + 1}
            priorityMetaTintStyle={tintStyles.priorityMeta}
            itemIndexTintStyle={tintStyles.itemIndex}
          />
        </View>
        <Text style={styles.focusTitle}>{activeCard.affirmacao}</Text>
        <ScrollView style={styles.focusScroll} showsVerticalScrollIndicator={false}>
          <ReviewPreviewItemContent card={activeCard} stepBadgeTintStyle={tintStyles.stepBadge} />
        </ScrollView>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.railContent}
        style={styles.rail}
      >
        {cards.map((card, index) => {
          const isActive = card.id === activeId;
          return (
            <Pressable
              key={card.id}
              onPress={() => setActiveId(card.id)}
              style={({ pressed }) => [
                styles.railChip,
                isActive ? tintStyles.chipActive : tintStyles.chipIdle,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
              testID={`review-rail-chip-${card.id}`}
            >
              <Text style={[styles.railChipIndex, isActive && styles.railChipIndexActive]}>
                {String(index + 1).padStart(2, '0')}
              </Text>
              <Text style={styles.railChipTitle} numberOfLines={2}>
                {card.affirmacao}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    minHeight: 0,
    gap: SPACING.md,
  },
  focusPanel: {
    flex: 1,
    minHeight: 220,
    maxHeight: '58%',
    borderRadius: RADII.xl,
    borderWidth: 1,
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.md,
  },
  itemMetaRow: {
    marginBottom: SPACING.md,
  },
  focusTitle: {
    fontSize: 21,
    lineHeight: 30,
    color: COLORS.text,
    fontFamily: FONT_FAMILIES.semibold,
    fontWeight: FONT_WEIGHT.semibold,
    marginBottom: SPACING.sm,
  },
  focusScroll: {
    flex: 1,
  },
  rail: {
    maxHeight: 120,
    flexGrow: 0,
  },
  railContent: {
    gap: SPACING.sm,
    paddingBottom: SPACING.xs,
  },
  railChip: {
    width: 148,
    minHeight: 88,
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: SPACING.md,
    gap: SPACING.xs,
  },
  railChipIndex: {
    fontSize: TYPE_SCALE.xs,
    color: COLORS.textSecondary,
    fontFamily: FONT_FAMILIES.semibold,
    fontWeight: FONT_WEIGHT.semibold,
    letterSpacing: 1.2,
  },
  railChipIndexActive: {
    color: COLORS.text,
  },
  railChipTitle: {
    fontSize: TYPE_SCALE.sm,
    lineHeight: 18,
    color: COLORS.text,
    fontFamily: FONT_FAMILIES.regular,
  },
  pressed: {
    opacity: 0.88,
  },
});
