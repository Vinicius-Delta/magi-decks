export const SONIC_FEEDBACK_CUE_IDS = [
  'deck-start',
  'deck-complete',
  'ritual-reveal',
  'focus-complete',
] as const;

export type SonicFeedbackCueId = (typeof SONIC_FEEDBACK_CUE_IDS)[number];

export const SONIC_FEEDBACK_REQUIRED_FIRST_PASS_CUES = [
  'deck-start',
  'deck-complete',
  'ritual-reveal',
  'focus-complete',
] as const satisfies readonly SonicFeedbackCueId[];

export const SONIC_FEEDBACK_CUE_ASSETS: Record<SonicFeedbackCueId, number> = {
  'deck-start': require('../../assets/audio/sonic-feedback/switch-tick.m4a'),
  'deck-complete': require('../../assets/audio/sonic-feedback/deck-complete.m4a'),
  'ritual-reveal': require('../../assets/audio/sonic-feedback/ritual-reveal.m4a'),
  'focus-complete': require('../../assets/audio/sonic-feedback/focus-complete.m4a'),
};

export const SONIC_FEEDBACK_GLOBAL_VOLUME_MULTIPLIER = Math.pow(10, -11 / 20);

export const SONIC_FEEDBACK_CUE_VOLUMES: Partial<Record<SonicFeedbackCueId, number>> = {
  'focus-complete': 0.55,
};

export function getSonicFeedbackCueVolume(cue: SonicFeedbackCueId): number {
  const cueVolume = SONIC_FEEDBACK_CUE_VOLUMES[cue] ?? 1;
  return cueVolume * SONIC_FEEDBACK_GLOBAL_VOLUME_MULTIPLIER;
}
