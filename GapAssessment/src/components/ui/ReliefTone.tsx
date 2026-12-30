import React from 'react';
import { StyleSheet, View } from 'react-native';

import { RELIEF } from '../../theme/relief';
import { COLORS, RADII } from '../../theme/tokens';

type ReliefToneProps = {
  /** Second tone of the face: the band along the bottom and right edges. */
  color: string;
  highlightColor?: string;
  radius?: number;
  testID?: string;
};

/** Decorative layer for a surface styled with `RELIEF_STYLE`. Render it as the first child. */
export function ReliefTone({ color, highlightColor = COLORS.surface, radius = RADII.xl, testID }: ReliefToneProps) {
  const innerRadius = Math.max(0, radius - RELIEF.outline);

  return (
    <View
      accessible={false}
      pointerEvents="none"
      style={[styles.layer, { borderRadius: innerRadius }]}
      testID={testID}
    >
      <View style={[styles.bottomBand, { backgroundColor: color }]} />
      <View style={[styles.rightBand, { backgroundColor: color }]} />
      <View style={[styles.highlight, { left: innerRadius, backgroundColor: highlightColor }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  layer: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  bottomBand: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: RELIEF.toneBottom,
  },
  rightBand: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    width: RELIEF.toneRight,
  },
  highlight: {
    position: 'absolute',
    // Sits inside the outline, not against it, as in the approved screens.
    top: 3,
    width: '22%',
    maxWidth: 51,
    height: 3,
    borderRadius: 1.5,
  },
});
