import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocale } from '../../i18n/LocaleContext';
import { COLORS, FONT_FAMILIES, FONT_WEIGHT, RADII, SPACING, TYPE_SCALE } from '../../theme/tokens';
import { getReviewPreviewFlaggedCards } from '../reviewLayouts/reviewPreviewData';
import { ReviewPreviewShell } from '../reviewLayouts/ReviewPreviewShell';
import { useReviewPreviewDeckTintStyles } from '../reviewLayouts/reviewPreviewTheme';
import { ReviewExpandMotionLayout } from './ReviewExpandMotionLayout';
import {
  DEFAULT_REVIEW_EXPAND_MOTION_VARIANT,
  REVIEW_EXPAND_MOTION_VARIANTS,
  type ReviewExpandMotionVariantId,
} from './reviewExpandMotionTypes';

export function ReviewExpandMotionPreviewHub() {
  const { locale } = useLocale();
  const [activeVariantId, setActiveVariantId] = useState<ReviewExpandMotionVariantId>(
    DEFAULT_REVIEW_EXPAND_MOTION_VARIANT
  );
  const cards = useMemo(() => getReviewPreviewFlaggedCards(locale), [locale]);
  const tintStyles = useReviewPreviewDeckTintStyles();

  const activeVariant =
    REVIEW_EXPAND_MOTION_VARIANTS.find((option) => option.id === activeVariantId) ??
    REVIEW_EXPAND_MOTION_VARIANTS[0];
  const isProductionVariant = activeVariant.id === 'production';

  const variantSelector = (
    <View style={styles.selectorBlock}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.selectorRow}>
        {REVIEW_EXPAND_MOTION_VARIANTS.map((option) => {
          const isActive = option.id === activeVariantId;
          return (
            <Pressable
              key={option.id}
              onPress={() => setActiveVariantId(option.id)}
              style={({ pressed }) => [
                styles.selectorSegment,
                isActive ? styles.selectorSegmentActive : styles.selectorSegmentIdle,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
              testID={`review-expand-motion-selector-${option.id}`}
            >
              <Text style={[styles.selectorLabel, isActive && styles.selectorLabelActive]}>{option.label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
      <Text style={styles.previewHint}>{activeVariant.description}</Text>
      <Text style={styles.previewHintSecondary}>
        {isProductionVariant
          ? 'This pill is the production-selected Review motion.'
          : 'Experiment only. Collapse and re-expand a row after switching pills to compare it with production.'}
      </Text>
    </View>
  );

  return (
    <ReviewPreviewShell
      previewKind="motion"
      layoutLabel={activeVariant.label}
      layoutSelector={variantSelector}
      flaggedCount={cards.length}
    >
      <ReviewExpandMotionLayout
        key={activeVariantId}
        cards={cards}
        tintStyles={tintStyles}
        isReducedMotion={false}
        variantId={activeVariantId}
      />
    </ReviewPreviewShell>
  );
}

const styles = StyleSheet.create({
  selectorBlock: {
    gap: SPACING.sm,
  },
  selectorRow: {
    gap: SPACING.xs,
    paddingRight: SPACING.sm,
  },
  previewHint: {
    fontSize: TYPE_SCALE.sm,
    lineHeight: 20,
    color: COLORS.ink,
    fontFamily: FONT_FAMILIES.semibold,
    fontWeight: FONT_WEIGHT.semibold,
  },
  previewHintSecondary: {
    fontSize: TYPE_SCALE.xs,
    lineHeight: 16,
    color: COLORS.textSecondary,
    fontFamily: FONT_FAMILIES.regular,
  },
  selectorSegment: {
    borderRadius: RADII.pill,
    borderWidth: 1,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    minHeight: 36,
    justifyContent: 'center',
  },
  selectorSegmentActive: {
    backgroundColor: COLORS.ink,
    borderColor: COLORS.ink,
  },
  selectorSegmentIdle: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.hairline,
  },
  selectorLabel: {
    fontSize: TYPE_SCALE.sm,
    color: COLORS.textSecondary,
    fontFamily: FONT_FAMILIES.semibold,
    fontWeight: FONT_WEIGHT.semibold,
  },
  selectorLabelActive: {
    color: COLORS.surface,
  },
  pressed: {
    opacity: 0.88,
  },
});
