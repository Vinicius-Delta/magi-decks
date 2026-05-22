import {
  clampHomeCardDrag,
  getHomeCardDragRotation,
  HOME_CARD_DRAG_LIMITS,
} from '../homeScreenMotion';

describe('home screen motion helpers', () => {
  it('clamps drag translation inside the safe envelope', () => {
    expect(clampHomeCardDrag(99, 'x')).toBe(HOME_CARD_DRAG_LIMITS.x);
    expect(clampHomeCardDrag(-99, 'x')).toBe(-HOME_CARD_DRAG_LIMITS.x);
    expect(clampHomeCardDrag(99, 'y')).toBe(HOME_CARD_DRAG_LIMITS.y);
    expect(clampHomeCardDrag(-99, 'y')).toBe(-HOME_CARD_DRAG_LIMITS.y);
    expect(clampHomeCardDrag(2.5, 'x')).toBe(2.5);
  });

  it('derives bounded drag rotation from horizontal movement', () => {
    expect(getHomeCardDragRotation(HOME_CARD_DRAG_LIMITS.x)).toBeCloseTo(HOME_CARD_DRAG_LIMITS.rotation);
    expect(getHomeCardDragRotation(-HOME_CARD_DRAG_LIMITS.x)).toBeCloseTo(-HOME_CARD_DRAG_LIMITS.rotation);
    expect(getHomeCardDragRotation(HOME_CARD_DRAG_LIMITS.x / 2)).toBeCloseTo(HOME_CARD_DRAG_LIMITS.rotation / 2);
  });
});
