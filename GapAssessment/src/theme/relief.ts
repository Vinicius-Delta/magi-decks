import type { ViewStyle } from 'react-native';

import { COLORS, withAlpha } from './tokens';

/** Flat "printed piece" relief: ink outline, ink base underneath, hard shadow, no blur. */
export const RELIEF = {
  outline: 2.5,
  depth: 3,
  toneBottom: 7,
  toneRight: 3,
  shadowX: 4,
  shadowY: 7,
} as const;

const SHADOW_COLOR = withAlpha(COLORS.ink, 0.16);

function hardShadow(baseDepth: number, shadowDrop: number) {
  return `0px ${baseDepth}px 0px ${COLORS.ink}, ${RELIEF.shadowX}px ${shadowDrop}px 0px ${SHADOW_COLOR}`;
}

export const RELIEF_STYLE: ViewStyle = {
  borderWidth: RELIEF.outline,
  borderColor: COLORS.ink,
  boxShadow: hardShadow(RELIEF.depth, RELIEF.shadowY),
};

/** The face travels down and covers its base; the shadow stays where it was. */
export const RELIEF_PRESSED_STYLE: ViewStyle = {
  transform: [{ translateY: RELIEF.depth }],
  boxShadow: hardShadow(0, RELIEF.shadowY - RELIEF.depth),
};
