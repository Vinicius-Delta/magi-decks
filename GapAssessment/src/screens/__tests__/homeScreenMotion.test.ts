import {
  clampHomeCardDrag,
  getHomeCardDragRotation,
  getHomeDeckRestTiltDeg,
  getHomeCardSwipeProgress,
  getHomeCardSwipeThreshold,
  HOME_CARD_DRAG_LIMITS,
  HOME_DECK_REST_TILT_MAX_DEG,
  isHomeCardSwipeArmed,
  isHomeCardRightSwipe,
} from '../homeScreenMotion';

describe('home screen motion helpers', () => {
  it('clamps drag translation inside the safe envelope', () => {
    expect(clampHomeCardDrag(200, 'x')).toBe(HOME_CARD_DRAG_LIMITS.x);
    expect(clampHomeCardDrag(-200, 'x')).toBe(-HOME_CARD_DRAG_LIMITS.x);
    expect(clampHomeCardDrag(99, 'y')).toBe(HOME_CARD_DRAG_LIMITS.y);
    expect(clampHomeCardDrag(-99, 'y')).toBe(-HOME_CARD_DRAG_LIMITS.y);
    expect(clampHomeCardDrag(2.5, 'x')).toBe(2.5);
  });

  it('derives bounded drag rotation from horizontal movement', () => {
    expect(getHomeCardDragRotation(HOME_CARD_DRAG_LIMITS.x)).toBeCloseTo(HOME_CARD_DRAG_LIMITS.rotation);
    expect(getHomeCardDragRotation(-HOME_CARD_DRAG_LIMITS.x)).toBeCloseTo(-HOME_CARD_DRAG_LIMITS.rotation);
    expect(getHomeCardDragRotation(HOME_CARD_DRAG_LIMITS.x / 2)).toBeCloseTo(HOME_CARD_DRAG_LIMITS.rotation / 2);
  });

  it('computes a swipe threshold that stays below the drag clamp', () => {
    expect(getHomeCardSwipeThreshold(320)).toBeGreaterThan(0);
    expect(getHomeCardSwipeThreshold(320)).toBeLessThan(HOME_CARD_DRAG_LIMITS.x);
    expect(getHomeCardSwipeThreshold(999)).toBeLessThan(HOME_CARD_DRAG_LIMITS.x);
  });

  it('treats only drags past the threshold as a right swipe activation', () => {
    const threshold = getHomeCardSwipeThreshold(320);

    expect(isHomeCardRightSwipe(threshold + 1, threshold)).toBe(true);
    expect(isHomeCardRightSwipe(threshold, threshold)).toBe(false);
    expect(isHomeCardRightSwipe(threshold - 1, threshold)).toBe(false);
  });

  it('normalizes swipe progress between idle and armed states', () => {
    const threshold = getHomeCardSwipeThreshold(320);

    expect(getHomeCardSwipeProgress(0, threshold)).toBe(0);
    expect(getHomeCardSwipeProgress(threshold / 2, threshold)).toBeCloseTo(0.5);
    expect(getHomeCardSwipeProgress(threshold, threshold)).toBe(1);
    expect(getHomeCardSwipeProgress(threshold * 2, threshold)).toBe(1);
  });

  it('marks a swipe as armed once it reaches the threshold', () => {
    const threshold = getHomeCardSwipeThreshold(320);

    expect(isHomeCardSwipeArmed(threshold - 1, threshold)).toBe(false);
    expect(isHomeCardSwipeArmed(threshold, threshold)).toBe(true);
    expect(isHomeCardSwipeArmed(threshold + 1, threshold)).toBe(true);
  });

  it('tilts even catalog indexes positive and odd indexes negative at full pending work', () => {
    expect(
      getHomeDeckRestTiltDeg({ pendingCount: 12, totalCount: 12, catalogIndex: 0 })
    ).toBeCloseTo(HOME_DECK_REST_TILT_MAX_DEG);
    expect(
      getHomeDeckRestTiltDeg({ pendingCount: 12, totalCount: 12, catalogIndex: 1 })
    ).toBeCloseTo(-HOME_DECK_REST_TILT_MAX_DEG);
    expect(
      getHomeDeckRestTiltDeg({ pendingCount: 12, totalCount: 12, catalogIndex: 2 })
    ).toBeCloseTo(HOME_DECK_REST_TILT_MAX_DEG);
    expect(
      getHomeDeckRestTiltDeg({ pendingCount: 12, totalCount: 12, catalogIndex: 3 })
    ).toBeCloseTo(-HOME_DECK_REST_TILT_MAX_DEG);
  });

  it('scales resting tilt proportionally to pending work', () => {
    expect(
      getHomeDeckRestTiltDeg({ pendingCount: 6, totalCount: 12, catalogIndex: 1 })
    ).toBeCloseTo(-HOME_DECK_REST_TILT_MAX_DEG / 2);
  });

  it('returns flat resting tilt when every card is confirmed', () => {
    expect(getHomeDeckRestTiltDeg({ pendingCount: 0, totalCount: 12, catalogIndex: 0 })).toBe(0);
  });

  it('keeps partial tilt for completed decks with flagged cards only', () => {
    expect(
      getHomeDeckRestTiltDeg({ pendingCount: 4, totalCount: 12, catalogIndex: 2 })
    ).toBeCloseTo(HOME_DECK_REST_TILT_MAX_DEG / 3);
  });

  it('guards zero-total decks', () => {
    expect(getHomeDeckRestTiltDeg({ pendingCount: 3, totalCount: 0, catalogIndex: 0 })).toBe(0);
  });
});
