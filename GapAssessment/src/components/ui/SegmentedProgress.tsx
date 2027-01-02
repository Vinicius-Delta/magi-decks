import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { COLORS, RADII, SPACING } from '../../theme/tokens';

type SegmentedProgressProps = {
  activeCount: number;
  activeSegmentStyle?: StyleProp<ViewStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  count: number;
  /** Extra style for the last active segment, the step the user is on. */
  currentSegmentStyle?: StyleProp<ViewStyle>;
  inactiveSegmentStyle?: StyleProp<ViewStyle>;
  segmentStyle?: StyleProp<ViewStyle>;
  /** Fill of each active segment by position, for flows where every step has its own deck color. */
  segmentColors?: readonly string[];
  testID?: string;
  segmentTestID?: string;
};

export function SegmentedProgress({
  activeCount,
  activeSegmentStyle,
  containerStyle,
  count,
  currentSegmentStyle,
  inactiveSegmentStyle,
  segmentStyle,
  segmentColors,
  testID,
  segmentTestID,
}: SegmentedProgressProps) {
  return (
    <View style={[styles.container, containerStyle]} testID={testID}>
      {Array.from({ length: count }).map((_, index) => {
        const isActive = index < activeCount;
        return (
          <View
            key={`${segmentTestID ?? 'segment'}-${index}`}
            style={[
              styles.segment,
              segmentStyle,
              isActive ? styles.segmentActive : inactiveSegmentStyle,
              isActive && segmentColors?.[index] ? { backgroundColor: segmentColors[index] } : null,
              isActive ? activeSegmentStyle : null,
              index === activeCount - 1 ? currentSegmentStyle : null,
            ]}
            testID={segmentTestID}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: SPACING.xs,
    height: 8,
    width: '100%',
  },
  segment: {
    flex: 1,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.paperCard,
    borderWidth: 1.1,
    borderColor: COLORS.ink,
  },
  segmentActive: {
    backgroundColor: COLORS.ink,
  },
});
