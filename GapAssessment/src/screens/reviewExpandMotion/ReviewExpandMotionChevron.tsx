import React from 'react';
import Animated from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { COLORS } from '../../theme/tokens';

type ReviewExpandMotionChevronProps = {
  style?: object;
};

export function ReviewExpandMotionChevron({ style }: ReviewExpandMotionChevronProps) {
  return (
    <Animated.View style={style}>
      <Svg accessible={false} width={16} height={16} viewBox="0 0 16 16">
        <Path
          d="M6 3.5 10.5 8 6 12.5"
          fill="none"
          stroke={COLORS.textSecondary}
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    </Animated.View>
  );
}
