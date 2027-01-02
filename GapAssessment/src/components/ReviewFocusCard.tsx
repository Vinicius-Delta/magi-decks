import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { getDeckById } from '../data/decks';
import { useLocale } from '../i18n/LocaleContext';
import { ReviewActionCard } from './ui';
import { getDeckTheme } from '../theme/deckThemes';
import { COLORS, FONT_FAMILIES, FONT_WEIGHT, RADII, SPACING, TYPE_SCALE, withAlpha } from '../theme/tokens';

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
  const { t, locale } = useLocale();
  const deckTheme = getDeckTheme(deckId);

  const deckTintStyle = useMemo(
    () => ({ backgroundColor: deckTheme.surface }),
    [deckTheme]
  );
  const stepBadgeTintStyle = useMemo(
    () => ({ backgroundColor: deckTheme.title }),
    [deckTheme]
  );
  const titleColor = { color: deckTheme.title };
  const supportingColor = { color: deckTheme.onSurface };
  const isArchived = variant === 'archived';
  const visiblePassos = isArchived ? passos.slice(0, 2) : passos;

  return (
    <ReviewActionCard
      testID={testID}
      tintStyle={deckTintStyle}
      tone={deckTheme.surfaceMuted}
      highlightColor={deckId === 'linkedin' ? COLORS.highlightOnBlue : undefined}
      variant={isArchived ? 'archived' : variant === 'ritual' ? 'ritual' : 'featured'}
      style={styles.card}
    >
      <Text style={[styles.deckLabel, supportingColor]}>{getDeckById(deckId, locale)?.title}</Text>
      <View style={styles.itemHeader}>
        <Text style={[styles.itemTitle, isArchived ? styles.itemTitleArchived : null, titleColor]}>{tituloAcao}</Text>
      </View>

      <View style={styles.expandedContent}>
        <View style={[styles.dicaBox, isArchived ? styles.dicaBoxArchived : null]}>
          <Text style={[styles.dicaText, isArchived ? styles.dicaTextArchived : null, supportingColor]}>{dica}</Text>
        </View>
        <View style={[styles.passosBox, isArchived ? styles.passosBoxArchived : null, { borderTopColor: deckTheme.border }]}>
          <Text style={[styles.sectionStamp, isArchived ? styles.sectionStampArchived : null, titleColor]}>
            {t('review.card.howTitle')}
          </Text>
          {visiblePassos.map((passo, idx) => (
            <View key={`${testID}-step-${idx + 1}`} style={styles.passoRow}>
              <View style={[styles.stepBadge, stepBadgeTintStyle, isArchived ? styles.stepBadgeArchived : null]}>
                <Text style={[styles.stepBadgeText, { color: deckTheme.surface }]}>{idx + 1}</Text>
              </View>
              <Text style={[styles.passoText, isArchived ? styles.passoTextArchived : null, supportingColor]}>{passo}</Text>
            </View>
          ))}
        </View>
      </View>
    </ReviewActionCard>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingHorizontal: 20,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  deckLabel: {
    fontSize: 13,
    fontFamily: FONT_FAMILIES.bold,
    fontWeight: FONT_WEIGHT.bold,
    marginBottom: SPACING.sm,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
  },
  itemTitle: {
    width: '100%',
    fontSize: 22,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.ink,
    lineHeight: 30,
    letterSpacing: -0.4,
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
    paddingTop: SPACING.xs,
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
    minWidth: 22,
    height: 22,
    borderRadius: RADII.pill,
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
