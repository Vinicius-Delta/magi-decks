import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocale } from '../../../i18n/LocaleContext';
import { ReviewPreviewItemContent, ReviewPreviewItemMeta } from '../ReviewPreviewItemContent';
import type { ReviewLayoutProps } from '../reviewLayoutTypes';
import { COLORS, FONT_FAMILIES, FONT_WEIGHT, RADII, SPACING, TYPE_SCALE } from '../../../theme/tokens';

export function StepperLayout({ cards, tintStyles }: ReviewLayoutProps) {
  const { locale } = useLocale();
  const previousLabel = locale === 'en' ? 'Previous' : 'Anterior';
  const nextLabel = locale === 'en' ? 'Next' : 'Próximo';
  const lastLabel = locale === 'en' ? 'Last item' : 'Último';
  const [activeIndex, setActiveIndex] = useState(0);
  const activeCard = cards[activeIndex];

  if (!activeCard) {
    return null;
  }

  const canGoBack = activeIndex > 0;
  const canGoForward = activeIndex < cards.length - 1;

  return (
    <View style={styles.root} testID="review-layout-stepper">
      <View style={styles.progressRow}>
        {cards.map((card, index) => (
          <View
            key={card.id}
            style={[
              styles.progressSegment,
              index <= activeIndex ? tintStyles.chipActive : tintStyles.chipIdle,
            ]}
          />
        ))}
      </View>
      <Text style={styles.progressLabel}>
        {activeIndex + 1} / {cards.length}
      </Text>

      <View style={[styles.card, tintStyles.reviewItem]}>
        <View style={styles.itemMetaRow}>
          <ReviewPreviewItemMeta
            itemNumber={activeIndex + 1}
            priorityMetaTintStyle={tintStyles.priorityMeta}
            itemIndexTintStyle={tintStyles.itemIndex}
          />
        </View>
        <Text style={styles.cardTitle}>{activeCard.affirmacao}</Text>
        <ReviewPreviewItemContent card={activeCard} stepBadgeTintStyle={tintStyles.stepBadge} />
      </View>

      <View style={styles.navRow}>
        <Pressable
          onPress={() => setActiveIndex((index) => Math.max(0, index - 1))}
          disabled={!canGoBack}
          style={({ pressed }) => [
            styles.navButton,
            !canGoBack && styles.navButtonDisabled,
            pressed && canGoBack && styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityState={{ disabled: !canGoBack }}
          testID="review-stepper-prev"
        >
          <Text style={styles.navButtonText}>{previousLabel}</Text>
        </Pressable>
        <Pressable
          onPress={() => setActiveIndex((index) => Math.min(cards.length - 1, index + 1))}
          disabled={!canGoForward}
          style={({ pressed }) => [
            styles.navButton,
            styles.navButtonPrimary,
            !canGoForward && styles.navButtonDisabled,
            pressed && canGoForward && styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityState={{ disabled: !canGoForward }}
          testID="review-stepper-next"
        >
          <Text style={[styles.navButtonText, styles.navButtonPrimaryText]}>
            {canGoForward ? nextLabel : lastLabel}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    minHeight: 0,
    gap: SPACING.md,
  },
  progressRow: {
    flexDirection: 'row',
    gap: SPACING.xs,
  },
  progressSegment: {
    flex: 1,
    height: 4,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  progressLabel: {
    fontSize: TYPE_SCALE.xs,
    color: COLORS.textSecondary,
    fontFamily: FONT_FAMILIES.semibold,
    fontWeight: FONT_WEIGHT.semibold,
    letterSpacing: 1,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  card: {
    flex: 1,
    borderRadius: RADII.xl,
    borderWidth: 1,
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.inset,
    minHeight: 280,
  },
  itemMetaRow: {
    marginBottom: SPACING.md,
  },
  cardTitle: {
    fontSize: 21,
    lineHeight: 30,
    color: COLORS.text,
    fontFamily: FONT_FAMILIES.semibold,
    fontWeight: FONT_WEIGHT.semibold,
    marginBottom: SPACING.sm,
  },
  navRow: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  navButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.md,
  },
  navButtonPrimary: {
    borderColor: COLORS.borderSoft,
    backgroundColor: COLORS.ink,
  },
  navButtonDisabled: {
    opacity: 0.45,
  },
  navButtonText: {
    fontSize: TYPE_SCALE.base,
    color: COLORS.text,
    fontFamily: FONT_FAMILIES.bold,
    fontWeight: FONT_WEIGHT.bold,
  },
  navButtonPrimaryText: {
    color: COLORS.surface,
  },
  pressed: {
    opacity: 0.88,
  },
});
