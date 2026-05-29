import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useLocale } from '../../i18n/LocaleContext';
import { COLORS, FONT_FAMILIES, FONT_WEIGHT, RADII, SPACING, TYPE_SCALE } from '../../theme/tokens';

export function ReviewFlaggedItemMeta({
  itemNumber,
  priorityMetaTintStyle,
  itemIndexTintStyle,
}: {
  itemNumber: number;
  priorityMetaTintStyle: { backgroundColor: string; borderColor: string };
  itemIndexTintStyle: { color: string };
}) {
  const { t } = useLocale();
  const cardNumberText = String(itemNumber).padStart(2, '0');
  const isPriorityCard = itemNumber === 1;

  if (isPriorityCard) {
    return (
      <View style={[styles.priorityMetaPill, priorityMetaTintStyle]}>
        <Text style={styles.priorityMetaIndexText}>
          {t('review.item.label')} {cardNumberText}
        </Text>
        <View style={styles.priorityMetaDivider} />
        <Text style={styles.priorityBadgeText}>{t('review.item.priorityBadge')}</Text>
      </View>
    );
  }

  return (
    <Text style={[styles.itemIndexEyebrow, itemIndexTintStyle]}>
      {t('review.item.label')} {cardNumberText}
    </Text>
  );
}

const styles = StyleSheet.create({
  priorityMetaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: RADII.pill,
    paddingHorizontal: SPACING.xxs,
    paddingVertical: SPACING.xs,
    borderWidth: 1,
    gap: SPACING.xs,
  },
  priorityMetaIndexText: {
    fontSize: TYPE_SCALE.xs,
    color: COLORS.textSecondary,
    fontWeight: FONT_WEIGHT.semibold,
    fontFamily: FONT_FAMILIES.semibold,
    letterSpacing: 1.4,
  },
  priorityMetaDivider: {
    width: 1,
    height: 12,
    backgroundColor: COLORS.borderSoft,
  },
  priorityBadgeText: {
    fontSize: TYPE_SCALE.xs,
    color: COLORS.textSecondary,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.bold,
    letterSpacing: 0.6,
  },
  itemIndexEyebrow: {
    fontSize: TYPE_SCALE.xs,
    fontWeight: FONT_WEIGHT.semibold,
    fontFamily: FONT_FAMILIES.semibold,
    letterSpacing: 1.4,
  },
});
