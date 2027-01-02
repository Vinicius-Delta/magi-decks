import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { RELIEF } from '../../theme/relief';
import { COLORS, RADII } from '../../theme/tokens';

/** The highlight is an arc that follows the top left corner, inside the outline. */
const HIGHLIGHT_STROKE = 3;
/** Distance from the inside of the outline to the middle of the stroke. */
const HIGHLIGHT_INSET = 4.5;
/** Degrees clockwise from the right: 180 is the left side and 270 is the top. */
const HIGHLIGHT_FROM = 188;
const HIGHLIGHT_TO = 262;

function getHighlightPath(corner: number) {
  // Small corners keep most of their radius, so the arc still reads as a curve.
  const radius = Math.max(corner - HIGHLIGHT_INSET, corner * 0.6);
  const point = (degrees: number) => {
    const angle = (degrees * Math.PI) / 180;
    return `${(corner + radius * Math.cos(angle)).toFixed(2)} ${(corner + radius * Math.sin(angle)).toFixed(2)}`;
  };

  return `M${point(HIGHLIGHT_FROM)}A${radius} ${radius} 0 0 1 ${point(HIGHLIGHT_TO)}`;
}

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
      <Svg accessible={false} width={innerRadius} height={innerRadius} style={styles.highlight}>
        <Path
          d={getHighlightPath(innerRadius)}
          fill="none"
          stroke={highlightColor}
          strokeWidth={HIGHLIGHT_STROKE}
          strokeLinecap="round"
        />
      </Svg>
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
    top: 0,
    left: 0,
  },
});
