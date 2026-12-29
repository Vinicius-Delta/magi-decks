import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useLocale } from '../../i18n/LocaleContext';
import type { Card } from '../../types';
import { COLORS, FONT_FAMILIES, FONT_WEIGHT, RADII, SPACING, TYPE_SCALE, withAlpha } from '../../theme/tokens';

type ReviewItemTone = 'flagged' | 'approved';

export type ReviewFaceColors = {
  tone: string;
  highlight?: string;
  title: string;
  text: string;
  divider: string;
  badgeText: string;
};

type ReviewFlaggedItemExpandedContentProps = {
  face?: ReviewFaceColors;
  card: Card;
  stepBadgeTintStyle: { backgroundColor: string; borderColor: string };
  testID?: string;
  tone?: ReviewItemTone;
};

export function ReviewFlaggedItemExpandedContent({
  card,
  stepBadgeTintStyle,
  testID,
  tone = 'flagged',
  face,
}: ReviewFlaggedItemExpandedContentProps) {
  const { t } = useLocale();
  const isApprovedTone = tone === 'approved';
  const titleColor = face ? { color: face.title } : null;
  const textColor = face ? { color: face.text } : null;

  return (
    <View style={styles.expandedContent} testID={testID}>
      <View style={[styles.dicaBox, isApprovedTone ? styles.dicaBoxApproved : null]}>
        <Text style={[styles.dicaText, isApprovedTone ? styles.dicaTextApproved : null, textColor]}>{card.dica}</Text>
      </View>
      <View style={[styles.passosBox, isApprovedTone ? styles.passosBoxApproved : null, face ? { borderTopColor: face.divider } : null]}>
        <Text style={[styles.sectionStamp, isApprovedTone ? styles.sectionStampApproved : null, titleColor]}>
          {t('review.item.howTitle')}
        </Text>
        {card.passos.map((passo, idx) => (
          <View key={idx} style={styles.passoRow}>
            <View style={[styles.stepBadge, stepBadgeTintStyle, isApprovedTone ? styles.stepBadgeApproved : null]}>
              <Text style={[styles.stepBadgeText, face ? { color: face.badgeText } : null]}>{idx + 1}</Text>
            </View>
            <Text style={[styles.passoText, isApprovedTone ? styles.passoTextApproved : null, textColor]}>{passo}</Text>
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
  dicaBoxApproved: {
    paddingTop: SPACING.xs,
  },
  dicaText: {
    fontSize: TYPE_SCALE.body,
    color: COLORS.bodySlate,
    lineHeight: 22,
    fontFamily: FONT_FAMILIES.regular,
  },
  dicaTextApproved: {
    color: COLORS.textSecondary,
    lineHeight: 21,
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
  sectionStampApproved: {
    color: withAlpha(COLORS.textSecondary, 0.8),
    marginBottom: SPACING.xxs,
  },
  passosBox: {
    gap: SPACING.compact,
    paddingTop: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.hairline,
  },
  passosBoxApproved: {
    paddingTop: SPACING.md,
    gap: SPACING.sm,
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
  stepBadgeApproved: {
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
  passoTextApproved: {
    color: COLORS.bodySlate,
  },
});
