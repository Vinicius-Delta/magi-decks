import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useLocale } from '../i18n/LocaleContext';
import { COLORS, FONT_FAMILIES, FONT_WEIGHT, RADII, SPACING, TYPE_SCALE, withAlpha } from '../theme/tokens';

const CARD_DECK_THEMES = {
  curriculo: {
    surfaceMuted: COLORS.curriculoSurfaceMuted,
    border: COLORS.curriculoBorder,
  },
  portfolio: {
    surfaceMuted: COLORS.portfolioSurfaceMuted,
    border: COLORS.portfolioBorder,
  },
  linkedin: {
    surfaceMuted: COLORS.linkedinSurfaceMuted,
    border: COLORS.linkedinBorder,
  },
} as const;

export type ReviewFocusCardProps = {
  deckId: string;
  tituloAcao: string;
  dica: string;
  passos: string[];
  testID: string;
  variant?: 'default' | 'ritual';
};

export function ReviewFocusCard({
  deckId,
  tituloAcao,
  dica,
  passos,
  testID,
  variant = 'default',
}: ReviewFocusCardProps) {
  const { t } = useLocale();
  const deckTheme = CARD_DECK_THEMES[deckId as keyof typeof CARD_DECK_THEMES] ?? CARD_DECK_THEMES.curriculo;

  const deckTintStyle = useMemo(
    () => ({
      backgroundColor: withAlpha(COLORS.surface, 0.96),
      borderColor: withAlpha(deckTheme.border, 0.34),
    }),
    [deckTheme.border]
  );
  const stepBadgeTintStyle = useMemo(
    () => ({
      backgroundColor: withAlpha(deckTheme.surfaceMuted, 0.3),
      borderColor: withAlpha(deckTheme.border, 0.38),
    }),
    [deckTheme.border, deckTheme.surfaceMuted]
  );

  return (
    <View
      style={[
        styles.reviewItem,
        deckTintStyle,
        variant === 'default' ? styles.reviewItemFeatured : styles.reviewItemRitual,
      ]}
      testID={testID}
    >
      <View style={styles.itemHeader}>
        <Text style={styles.itemTitle}>{tituloAcao}</Text>
      </View>

      <View style={styles.expandedContent}>
        <View style={styles.dicaBox}>
          <Text style={styles.dicaText}>{dica}</Text>
        </View>
        <View style={styles.passosBox}>
          <Text style={styles.sectionStamp}>{t('review.item.howTitle')}</Text>
          {passos.map((passo, idx) => (
            <View key={`${testID}-step-${idx + 1}`} style={styles.passoRow}>
              <View style={[styles.stepBadge, stepBadgeTintStyle]}>
                <Text style={styles.stepBadgeText}>{idx + 1}</Text>
              </View>
              <Text style={styles.passoText}>{passo}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  reviewItem: {
    position: 'relative',
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.section,
    paddingBottom: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    overflow: 'hidden',
  },
  reviewItemFeatured: {
    shadowColor: COLORS.ink,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.035,
    shadowRadius: 12,
    elevation: 1,
  },
  reviewItemRitual: {
    borderRadius: RADII.xl,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
  },
  itemTitle: {
    width: '100%',
    fontSize: 21,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.ink,
    lineHeight: 30,
    fontFamily: FONT_FAMILIES.semibold,
  },
  expandedContent: {
    gap: SPACING.lg,
  },
  dicaBox: {
    paddingTop: SPACING.lg,
    gap: SPACING.sm,
  },
  dicaText: {
    fontSize: TYPE_SCALE.body,
    color: COLORS.bodySlate,
    lineHeight: 22,
    fontFamily: FONT_FAMILIES.regular,
  },
  passosBox: {
    gap: SPACING.compact,
    paddingTop: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.hairline,
  },
  sectionStamp: {
    alignSelf: 'flex-start',
    fontSize: 14,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
    fontFamily: FONT_FAMILIES.bold,
    letterSpacing: 1.4,
  },
  passoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
  },
  stepBadge: {
    minWidth: 26,
    height: 26,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    backgroundColor: COLORS.paperBurn,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 1,
  },
  stepBadgeText: {
    fontSize: TYPE_SCALE.xs,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.ink,
    fontFamily: FONT_FAMILIES.bold,
  },
  passoText: {
    fontSize: TYPE_SCALE.body,
    color: COLORS.textSecondary,
    lineHeight: 20,
    flex: 1,
    fontFamily: FONT_FAMILIES.regular,
  },
});
