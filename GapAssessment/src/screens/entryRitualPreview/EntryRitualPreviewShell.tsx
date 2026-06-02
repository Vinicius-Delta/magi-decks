import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { COLORS, FONT_FAMILIES, FONT_WEIGHT, RADII, SPACING, TYPE_SCALE, withAlpha } from '../../theme/tokens';
import type { EntryRitualRenderableStatus } from '../entryRitualData';

const ALL_STATES: EntryRitualRenderableStatus[] = [
  'loading',
  'error',
  'locked',
  'pre-reveal',
  'focus',
  'completion',
  'no-focus',
];

const STATE_LABELS: Record<EntryRitualRenderableStatus, string> = {
  'loading': 'Loading',
  'error': 'Error',
  'locked': 'Locked',
  'pre-reveal': 'Pre-reveal',
  'focus': 'Focus',
  'completion': 'Completion',
  'no-focus': 'No Focus',
};

type EntryRitualPreviewShellProps = {
  activeState: EntryRitualRenderableStatus;
  onSelectState: (state: EntryRitualRenderableStatus) => void;
  children: React.ReactNode;
};

export function EntryRitualPreviewShell({
  activeState,
  onSelectState,
  children,
}: EntryRitualPreviewShellProps) {
  return (
    <View style={styles.shell}>
      <View style={styles.chrome}>
        <View style={styles.chromeTopRow}>
          <View style={styles.devBadge}>
            <Text style={styles.devBadgeText}>DEV</Text>
          </View>
          <Text style={styles.chromeTitle}>Entry Ritual Preview</Text>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsContainer}
        >
          {ALL_STATES.map((state) => {
            const isActive = state === activeState;

            return (
              <Pressable
                key={state}
                onPress={() => onSelectState(state)}
                style={[
                  styles.chip,
                  isActive ? styles.chipActive : styles.chipInactive,
                ]}
                accessibilityRole="button"
                accessibilityLabel={STATE_LABELS[state]}
              >
                <Text
                  style={[
                    styles.chipText,
                    isActive ? styles.chipTextActive : styles.chipTextInactive,
                  ]}
                >
                  {STATE_LABELS[state]}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    flex: 1,
    backgroundColor: COLORS.canvas,
  },
  chrome: {
    paddingTop: SPACING.md,
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.xs,
    backgroundColor: COLORS.paperBurn,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.hairline,
    gap: SPACING.sm,
    zIndex: 100,
  },
  chromeTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  devBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: RADII.sm,
    backgroundColor: COLORS.ember,
  },
  devBadgeText: {
    color: COLORS.ink,
    fontFamily: FONT_FAMILIES.semibold,
    fontSize: TYPE_SCALE.xs,
    fontWeight: FONT_WEIGHT.semibold,
    letterSpacing: 0.8,
  },
  chromeTitle: {
    color: COLORS.textSecondary,
    fontFamily: FONT_FAMILIES.medium,
    fontSize: TYPE_SCALE.label,
    fontWeight: FONT_WEIGHT.medium,
  },
  chipsContainer: {
    gap: SPACING.xs,
    paddingBottom: SPACING.xs,
  },
  chip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  chipActive: {
    backgroundColor: COLORS.ember,
    borderColor: COLORS.ember,
  },
  chipInactive: {
    backgroundColor: 'transparent',
    borderColor: withAlpha(COLORS.textSecondary, 0.2),
  },
  chipText: {
    fontSize: TYPE_SCALE.xs,
    fontFamily: FONT_FAMILIES.medium,
    fontWeight: FONT_WEIGHT.medium,
  },
  chipTextActive: {
    color: COLORS.ink,
  },
  chipTextInactive: {
    color: COLORS.textSecondary,
  },
  content: {
    flex: 1,
  },
});
