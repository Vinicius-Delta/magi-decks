/*
 * Curves of the approved motion (splash, Focus Lens reveal, Review entrance), written as
 * worklets so the animated styles can read a single clock in milliseconds.
 */

export const SPLASH_MS = 900;
export const REVEAL_MS = 950;
export const REVEAL_HAPTIC_MS = 500;
export const REVIEW_ENTRANCE_MS = 750;
export const REDUCED_REVEAL_MS = 200;
export const REDUCED_SPLASH_MS = 200;
export const REDUCED_REVIEW_MS = 110;
/** "Foco concluído": the whole entrance, and the moment the stamp touches the card. */
export const COMPLETION_MS = 1400;
export const COMPLETION_CONTACT_MS = 670;

export function clamp01(value: number): number {
  'worklet';
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

/** How far the clock `t` is between `from` and `to`, from 0 to 1. */
export function span(t: number, from: number, to: number): number {
  'worklet';
  return clamp01((t - from) / (to - from));
}

export function mix(from: number, to: number, k: number): number {
  'worklet';
  return from + (to - from) * k;
}

/** cubic-bezier(0.333, 0, 0.667, 1), "soft" in the motion spec. */
export function smooth(k: number): number {
  'worklet';
  return k * k * (3 - 2 * k);
}

export function outCubic(k: number): number {
  'worklet';
  return 1 - (1 - k) * (1 - k) * (1 - k);
}

export function outQuint(k: number): number {
  'worklet';
  const rest = 1 - k;
  return 1 - rest * rest * rest * rest * rest;
}

export function outBack(k: number, overshoot = 1.4): number {
  'worklet';
  const p = k - 1;
  return 1 + (overshoot + 1) * p * p * p + overshoot * p * p;
}

function solveBezier(x: number, x1: number, y1: number, x2: number, y2: number): number {
  'worklet';
  if (x <= 0) {
    return 0;
  }
  if (x >= 1) {
    return 1;
  }
  let low = 0;
  let high = 1;
  for (let i = 0; i < 24; i += 1) {
    const t = (low + high) / 2;
    const u = 1 - t;
    if (3 * x1 * t * u * u + 3 * x2 * t * t * u + t * t * t < x) {
      low = t;
    } else {
      high = t;
    }
  }
  const s = (low + high) / 2;
  const u = 1 - s;
  return 3 * y1 * s * u * u + 3 * y2 * s * s * u + s * s * s;
}

/** The lens on its way to the title: soft start, long deceleration. */
export function easeTravel(k: number): number {
  'worklet';
  return solveBezier(k, 0.45, 0, 0.15, 1);
}

/** The lens opening: decelerates without overshoot. */
export function easeOpen(k: number): number {
  'worklet';
  return solveBezier(k, 0, 0, 0.2, 1);
}

/** The Review entrance curve. */
export function easeEntrance(k: number): number {
  'worklet';
  return solveBezier(k, 0.16, 1, 0.3, 1);
}
