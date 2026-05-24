export const HOME_CARD_DRAG_LIMITS = {
  x: 120,
  y: 16,
  rotation: 2.5,
  pressCancelDistance: 10,
} as const;

export const HOME_CARD_NATIVE_GESTURE_LIMITS = {
  activeOffsetX: 12,
  failOffsetY: 16,
  swipeThresholdRatio: 0.30,
  swipeMaxWidth: 398,
} as const;

export function clampHomeCardDrag(value: number, axis: 'x' | 'y') {
  'worklet';

  const limit = axis === 'x' ? HOME_CARD_DRAG_LIMITS.x : HOME_CARD_DRAG_LIMITS.y;
  return Math.max(-limit, Math.min(limit, value));
}

export function getHomeCardDragRotation(translateX: number) {
  'worklet';

  const clampedX = clampHomeCardDrag(translateX, 'x');
  return (clampedX / HOME_CARD_DRAG_LIMITS.x) * HOME_CARD_DRAG_LIMITS.rotation;
}

export function getHomeCardSwipeThreshold(width: number) {
  const gestureWidth = Math.min(width, HOME_CARD_NATIVE_GESTURE_LIMITS.swipeMaxWidth);
  return Math.round(gestureWidth * HOME_CARD_NATIVE_GESTURE_LIMITS.swipeThresholdRatio);
}

export function isHomeCardRightSwipe(translateX: number, threshold: number) {
  'worklet';

  return translateX > threshold;
}

export function getHomeCardSwipeProgress(translateX: number, threshold: number) {
  'worklet';

  if (threshold <= 0) {
    return 0;
  }

  return Math.max(0, Math.min(1, translateX / threshold));
}

export function isHomeCardSwipeArmed(translateX: number, threshold: number) {
  'worklet';

  return getHomeCardSwipeProgress(translateX, threshold) >= 1;
}
