import { Easing, Extrapolation, interpolate } from 'react-native-reanimated';
import { SPACING } from '../../theme/tokens';

/** Expo-out: decisive deceleration without horizontal travel that clips text. */
export const REVIEW_SWIPE_EASE = Easing.bezier(0.16, 1, 0.3, 1);
export const REVIEW_SWIPE_ENTER_MS = 560;
export const REVIEW_SWIPE_EXIT_MS = 280;
export const REVIEW_EXPAND_REVEAL_PX = 8;
export const REVIEW_COLLAPSED_TITLE_LINE_HEIGHT = 22;

/** Fits two collapsed title lines plus vertical padding (no glyph clipping). */
export const REVIEW_COLLAPSED_ROW_MIN_HEIGHT =
  REVIEW_COLLAPSED_TITLE_LINE_HEIGHT * 2 + SPACING.lg * 2;

/** Master progress windows (0 = collapsed, 1 = expanded). Collapse reverses order automatically. */
/** Card height tracks master progress 1:1 so expand and collapse stay symmetric. */
export const REVIEW_EXPAND_CARD_SIZE_RANGE: [number, number] = [0, 1];
export const REVIEW_EXPAND_SHELL_RANGE: [number, number] = [0, 0.34];
export const REVIEW_EXPAND_COLLAPSED_TITLE_RANGE: [number, number] = [0.02, 0.26];
export const REVIEW_EXPAND_COLLAPSED_CHEVRON_RANGE: [number, number] = [0.04, 0.24];
export const REVIEW_EXPAND_TITLE_RANGE: [number, number] = [0.16, 0.6];
export const REVIEW_EXPAND_CHEVRON_RANGE: [number, number] = [0.14, 0.54];
export const REVIEW_EXPAND_DETAIL_RANGE: [number, number] = [0.26, 0.82];

export function expandStaggerProgress(progress: number, range: [number, number]) {
  'worklet';
  return interpolate(progress, range, [0, 1], Extrapolation.CLAMP);
}

export function expandRevealLayerStyle(
  progress: number,
  input: [number, number],
  travelPx: number,
  opacityInput: [number, number]
) {
  'worklet';

  return {
    opacity: interpolate(progress, opacityInput, [0, 1], Extrapolation.CLAMP),
    transform: [{ translateY: interpolate(progress, input, [travelPx, 0], Extrapolation.CLAMP) }],
  };
}

/** Full 0→1 reveal for a stagger slice (opacity + vertical enter). */
export function expandStaggerRevealStyle(progress: number, travelPx: number) {
  'worklet';
  return expandRevealLayerStyle(progress, [0, 1], travelPx, [0, 1]);
}
