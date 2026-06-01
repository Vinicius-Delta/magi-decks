export const SONIC_FEEDBACK_CUE_IDS = [
  'deck-start',
  'answer-confirm',
  'answer-flag',
  'deck-complete',
  'paper-unfold',
  'undo-reverse',
  'sound-on',
  'switch-tick',
  'ritual-reveal',
  'focus-complete',
  'shortcut-confirm',
  'review-landing',
] as const;

export type SonicFeedbackCueId = (typeof SONIC_FEEDBACK_CUE_IDS)[number];

export const SONIC_FEEDBACK_REQUIRED_FIRST_PASS_CUES = [
  'deck-start',
  'answer-confirm',
  'answer-flag',
  'deck-complete',
  'paper-unfold',
  'undo-reverse',
  'sound-on',
  'switch-tick',
  'ritual-reveal',
  'focus-complete',
] as const satisfies readonly SonicFeedbackCueId[];

export const SONIC_FEEDBACK_RESERVED_P2_CUES = [
  'shortcut-confirm',
  'review-landing',
] as const satisfies readonly SonicFeedbackCueId[];

export const SONIC_FEEDBACK_CUE_ASSETS: Record<SonicFeedbackCueId, number> = {
  'deck-start': require('../../assets/audio/sonic-feedback/switch-tick.m4a'),
  'answer-confirm': require('../../assets/audio/sonic-feedback/answer-confirm.m4a'),
  'answer-flag': require('../../assets/audio/sonic-feedback/answer-flag.m4a'),
  'deck-complete': require('../../assets/audio/sonic-feedback/deck-complete.m4a'),
  'paper-unfold': require('../../assets/audio/sonic-feedback/paper-unfold.m4a'),
  'undo-reverse': require('../../assets/audio/sonic-feedback/undo-reverse.m4a'),
  'sound-on': require('../../assets/audio/sonic-feedback/switch-tick.m4a'),
  'switch-tick': require('../../assets/audio/sonic-feedback/switch-tick.m4a'),
  'ritual-reveal': require('../../assets/audio/sonic-feedback/ritual-reveal.m4a'),
  'focus-complete': require('../../assets/audio/sonic-feedback/focus-complete.m4a'),
  'shortcut-confirm': require('../../assets/audio/sonic-feedback/shortcut-confirm.m4a'),
  'review-landing': require('../../assets/audio/sonic-feedback/review-landing.m4a'),
};

export const SONIC_FEEDBACK_GLOBAL_VOLUME_MULTIPLIER = Math.pow(10, -3 / 20);
export const SONIC_FEEDBACK_ANSWER_CUE_VOLUME_MULTIPLIER = Math.pow(10, -3 / 20);

export const SONIC_FEEDBACK_CUE_VOLUMES: Partial<Record<SonicFeedbackCueId, number>> = {
  'answer-confirm': SONIC_FEEDBACK_ANSWER_CUE_VOLUME_MULTIPLIER,
  'answer-flag': SONIC_FEEDBACK_ANSWER_CUE_VOLUME_MULTIPLIER,
  'focus-complete': 0.55,
};
