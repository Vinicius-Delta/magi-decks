import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocale } from '../i18n/LocaleContext';
import { COLORS, FONT_FAMILIES, FONT_WEIGHT, RADII, SPACING, TYPE_SCALE, withAlpha } from '../theme/tokens';

export const GLOBAL_NAV_FLOATING_OFFSET = SPACING.lg;
export const GLOBAL_NAV_SCROLL_CLEARANCE = 72;

type GlobalNavigationProps = {
  activeRoute: 'Home' | 'EntryRitual';
  onPressDeckCatalog?: () => void;
  onPressEntryRitual?: () => void;
};

type DestinationButtonProps = {
  active: boolean;
  label: string;
  onPress?: () => void;
  testID: string;
};

function DestinationButton({ active, label, onPress, testID }: DestinationButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={active || !onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active, disabled: active || !onPress }}
      style={({ pressed }) => [
        styles.destination,
        active && styles.destinationActive,
        pressed && !active && styles.destinationPressed,
      ]}
      testID={testID}
    >
      <Text style={[styles.destinationLabel, active && styles.destinationLabelActive]}>{label}</Text>
    </Pressable>
  );
}

export function GlobalNavigation({ activeRoute, onPressDeckCatalog, onPressEntryRitual }: GlobalNavigationProps) {
  const { t } = useLocale();

  return (
    <View style={styles.container} testID="global-navigation">
      <DestinationButton
        active={activeRoute === 'Home'}
        label={t('globalNav.deckCatalog')}
        onPress={onPressDeckCatalog}
        testID="global-navigation-home"
      />
      <DestinationButton
        active={activeRoute === 'EntryRitual'}
        label={t('globalNav.entryRitual')}
        onPress={onPressEntryRitual}
        testID="global-navigation-entry-ritual"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignSelf: 'center',
    padding: 4,
    borderRadius: RADII.pill,
    backgroundColor: withAlpha(COLORS.surface, 0.96),
    borderWidth: 1,
    borderColor: withAlpha(COLORS.textSecondary, 0.14),
    shadowColor: COLORS.shadow,
    shadowOpacity: 0.1,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  destination: {
    minHeight: 44,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADII.pill,
    justifyContent: 'center',
  },
  destinationActive: {
    backgroundColor: withAlpha(COLORS.ember, 0.16),
  },
  destinationPressed: {
    opacity: 0.72,
  },
  destinationLabel: {
    color: COLORS.textSecondary,
    fontFamily: FONT_FAMILIES.medium,
    fontSize: TYPE_SCALE.label,
    fontWeight: FONT_WEIGHT.medium,
  },
  destinationLabelActive: {
    color: COLORS.text,
    fontWeight: FONT_WEIGHT.medium,
  },
});
