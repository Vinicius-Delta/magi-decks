import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { COLORS, RADII, SPACING } from '../../theme/tokens';

type SegmentedProgressProps = {
  activeCount: number;
  activeSegmentStyle?: StyleProp<ViewStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  count: number;
  inactiveSegmentStyle?: StyleProp<ViewStyle>;
  segmentStyle?: StyleProp<ViewStyle>;
  testID?: string;
  segmentTestID?: string;
};

export function SegmentedProgress({
  activeCount,
  activeSegmentStyle,
  containerStyle,
  count,
  inactiveSegmentStyle,
  segmentStyle,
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
              isActive ? activeSegmentStyle : null,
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
    backgroundColor: COLORS.singed,
    opacity: 0.68,
  },
  segmentActive: {
    backgroundColor: COLORS.ember,
    opacity: 1,
  },
});
