// The approved Home shows the cards straight.
export const HOME_DECK_REST_TILT_MAX_DEG = 0;

export type HomeDeckRestTiltInput = {
  pendingCount: number;
  totalCount: number;
  catalogIndex: number;
  maxTiltDeg?: number;
};

export function getHomeDeckRestTiltDeg({
  pendingCount,
  totalCount,
  catalogIndex,
  maxTiltDeg = HOME_DECK_REST_TILT_MAX_DEG,
}: HomeDeckRestTiltInput): number {
  if (totalCount <= 0 || pendingCount <= 0) {
    return 0;
  }

  const clampedPending = Math.max(0, Math.min(pendingCount, totalCount));
  const ratio = clampedPending / totalCount;
  const magnitude = maxTiltDeg * ratio;
  const sign = catalogIndex % 2 === 0 ? 1 : -1;

  return sign * magnitude;
}

export function getHomeDeckPendingCount(
  answers: ReadonlyArray<{ response: string }>,
  totalCount: number
): number {
  const answered = answers.length;
  const precisoMelhorarCount = answers.filter((answer) => answer.response === 'preciso-melhorar').length;
  const unansweredCount = Math.max(0, totalCount - answered);

  return unansweredCount + precisoMelhorarCount;
}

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
