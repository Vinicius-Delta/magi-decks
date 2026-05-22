export const HOME_CARD_DRAG_LIMITS = {
  x: 6,
  y: 4,
  rotation: 0.6,
  pressCancelDistance: 5,
} as const;

export const HOME_CARD_NATIVE_GESTURE_LIMITS = {
  activeOffsetX: 4,
  failOffsetY: 12,
} as const;

export function clampHomeCardDrag(value: number, axis: 'x' | 'y') {
  const limit = axis === 'x' ? HOME_CARD_DRAG_LIMITS.x : HOME_CARD_DRAG_LIMITS.y;
  return Math.max(-limit, Math.min(limit, value));
}

export function getHomeCardDragRotation(translateX: number) {
  const clampedX = clampHomeCardDrag(translateX, 'x');
  return (clampedX / HOME_CARD_DRAG_LIMITS.x) * HOME_CARD_DRAG_LIMITS.rotation;
}
