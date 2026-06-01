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
  variant?: 'default' | 'ritual' | 'archived';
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
  const isArchived = variant === 'archived';
  const visiblePassos = isArchived ? passos.slice(0, 2) : passos;

  return (
    <View
      style={[
        styles.reviewItem,
        deckTintStyle,
        variant === 'default' ? styles.reviewItemFeatured : styles.reviewItemRitual,
        isArchived ? styles.reviewItemArchived : null,
      ]}
      testID={testID}
    >
      <View style={styles.itemHeader}>
        <Text style={[styles.itemTitle, isArchived ? styles.itemTitleArchived : null]}>{tituloAcao}</Text>
      </View>

      <View style={styles.expandedContent}>
        <View style={[styles.dicaBox, isArchived ? styles.dicaBoxArchived : null]}>
          <Text style={[styles.dicaText, isArchived ? styles.dicaTextArchived : null]}>{dica}</Text>
        </View>
        <View style={[styles.passosBox, isArchived ? styles.passosBoxArchived : null]}>
          <Text style={[styles.sectionStamp, isArchived ? styles.sectionStampArchived : null]}>
            {t('review.item.howTitle')}
          </Text>
          {visiblePassos.map((passo, idx) => (
            <View key={`${testID}-step-${idx + 1}`} style={styles.passoRow}>
              <View style={[styles.stepBadge, stepBadgeTintStyle, isArchived ? styles.stepBadgeArchived : null]}>
                <Text style={styles.stepBadgeText}>{idx + 1}</Text>
              </View>
              <Text style={[styles.passoText, isArchived ? styles.passoTextArchived : null]}>{passo}</Text>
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
  reviewItemArchived: {
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.lg,
    borderColor: withAlpha(COLORS.hairline, 0.92),
    backgroundColor: withAlpha(COLORS.surface, 0.9),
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
  itemTitleArchived: {
    fontSize: 20,
    lineHeight: 27,
  },
  expandedContent: {
    gap: SPACING.lg,
  },
  dicaBox: {
    paddingTop: SPACING.lg,
    gap: SPACING.sm,
  },
  dicaBoxArchived: {
    paddingTop: SPACING.md,
  },
  dicaText: {
    fontSize: TYPE_SCALE.body,
    color: COLORS.bodySlate,
    lineHeight: 22,
    fontFamily: FONT_FAMILIES.regular,
  },
  dicaTextArchived: {
    color: COLORS.textSecondary,
    lineHeight: 21,
  },
  passosBox: {
    gap: SPACING.compact,
    paddingTop: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.hairline,
  },
  passosBoxArchived: {
    paddingTop: SPACING.md,
    gap: SPACING.sm,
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
  sectionStampArchived: {
    color: withAlpha(COLORS.textSecondary, 0.8),
    marginBottom: SPACING.xxs,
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
  stepBadgeArchived: {
    opacity: 0.92,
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
  passoTextArchived: {
    color: COLORS.bodySlate,
  },
});
