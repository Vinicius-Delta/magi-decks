import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useLocale } from '../../i18n/LocaleContext';
import type { Card } from '../../types';
import { COLORS, FONT_FAMILIES, FONT_WEIGHT, RADII, SPACING, TYPE_SCALE } from '../../theme/tokens';

type ReviewFlaggedItemExpandedContentProps = {
  card: Card;
  stepBadgeTintStyle: { backgroundColor: string; borderColor: string };
  testID?: string;
};

export function ReviewFlaggedItemExpandedContent({
  card,
  stepBadgeTintStyle,
  testID,
}: ReviewFlaggedItemExpandedContentProps) {
  const { t } = useLocale();

  return (
    <View style={styles.expandedContent} testID={testID}>
      <View style={styles.dicaBox}>
        <Text style={styles.dicaText}>{card.dica}</Text>
      </View>
      <View style={styles.passosBox}>
        <Text style={styles.sectionStamp}>{t('review.item.howTitle')}</Text>
        {card.passos.map((passo, idx) => (
          <View key={idx} style={styles.passoRow}>
            <View style={[styles.stepBadge, stepBadgeTintStyle]}>
              <Text style={styles.stepBadgeText}>{idx + 1}</Text>
            </View>
            <Text style={styles.passoText}>{passo}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  expandedContent: {
    gap: SPACING.lg,
    paddingTop: SPACING.md,
  },
  dicaBox: {
    paddingTop: SPACING.sm,
    gap: SPACING.sm,
  },
  dicaText: {
    fontSize: TYPE_SCALE.body,
    color: COLORS.bodySlate,
    lineHeight: 22,
    fontFamily: FONT_FAMILIES.regular,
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
  passosBox: {
    gap: SPACING.compact,
    paddingTop: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSoft,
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
