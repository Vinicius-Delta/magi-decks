import { Easing } from 'react-native-reanimated';
import type { ReviewExpandMotionVariantId } from './reviewExpandMotionTypes';

export const REVIEW_EXPAND_MOTION_EASE = Easing.bezier(0.22, 1, 0.36, 1);
export const REVIEW_EXPAND_MOTION_ENTER_MS = 220;
export const REVIEW_EXPAND_MOTION_EXIT_MS = 160;
export const REVIEW_EXPAND_MOTION_AMPLIFIED_ENTER_MS = 320;
export const REVIEW_EXPAND_MOTION_AMPLIFIED_EXIT_MS = 240;

type OpacityRange = {
  input: [number, number] | [number, number, number];
  output: [number, number] | [number, number, number];
};

type TranslateYRange = {
  from: number;
  to: number;
  input?: [number, number];
};

type ScaleRange = {
  from: number;
  to: number;
};

export type ReviewExpandMotionLayerPreset = {
  enabled: boolean;
  opacity?: OpacityRange;
  translateY?: TranslateYRange;
  scale?: ScaleRange;
  rotate?: boolean;
  fadeChevron?: boolean;
};

export type ReviewExpandMotionPreset = {
  id: ReviewExpandMotionVariantId;
  useBinaryHeaderSwap: boolean;
  useCollapsedOverlay: boolean;
  shell: ReviewExpandMotionLayerPreset;
  collapsed: ReviewExpandMotionLayerPreset;
  expandedSection: ReviewExpandMotionLayerPreset;
  detail: ReviewExpandMotionLayerPreset;
  chevron: ReviewExpandMotionLayerPreset;
};

const disabledLayer: ReviewExpandMotionLayerPreset = { enabled: false };

const chevronRotateOnly: ReviewExpandMotionLayerPreset = {
  enabled: true,
  rotate: true,
  fadeChevron: false,
};

const chevronRotateAndFade: ReviewExpandMotionLayerPreset = {
  enabled: true,
  rotate: true,
  fadeChevron: true,
  opacity: { input: [0, 0.25], output: [1, 0] },
};

export const REVIEW_EXPAND_MOTION_PRESETS: Record<
  Exclude<ReviewExpandMotionVariantId, 'header-morph'>,
  ReviewExpandMotionPreset
> = {
  'fade-only': {
    id: 'fade-only',
    useBinaryHeaderSwap: true,
    useCollapsedOverlay: false,
    shell: disabledLayer,
    collapsed: disabledLayer,
    expandedSection: disabledLayer,
    detail: {
      enabled: true,
      opacity: { input: [0, 1], output: [0, 1] },
    },
    chevron: chevronRotateOnly,
  },
  'reveal-details': {
    id: 'reveal-details',
    useBinaryHeaderSwap: true,
    useCollapsedOverlay: false,
    shell: disabledLayer,
    collapsed: disabledLayer,
    expandedSection: disabledLayer,
    detail: {
      enabled: true,
      opacity: { input: [0, 1], output: [0, 1] },
      translateY: { from: 6, to: 0 },
    },
    chevron: chevronRotateOnly,
  },
  'single-slide': {
    id: 'single-slide',
    useBinaryHeaderSwap: false,
    useCollapsedOverlay: true,
    shell: disabledLayer,
    collapsed: {
      enabled: true,
      opacity: { input: [0, 0.28], output: [1, 0] },
      translateY: { from: 0, to: -4 },
    },
    expandedSection: {
      enabled: true,
      opacity: { input: [0, 0.18, 1], output: [0, 0.55, 1] },
      translateY: { from: 4, to: 0 },
    },
    detail: disabledLayer,
    chevron: chevronRotateAndFade,
  },
  attenuated: {
    id: 'attenuated',
    useBinaryHeaderSwap: false,
    useCollapsedOverlay: true,
    shell: disabledLayer,
    collapsed: {
      enabled: true,
      opacity: { input: [0, 0.22], output: [1, 0] },
    },
    expandedSection: {
      enabled: true,
      opacity: { input: [0, 1], output: [0, 1] },
      translateY: { from: 4, to: 0 },
      scale: { from: 0.992, to: 1 },
    },
    detail: disabledLayer,
    chevron: chevronRotateAndFade,
  },
  current: {
    id: 'current',
    useBinaryHeaderSwap: false,
    useCollapsedOverlay: true,
    shell: {
      enabled: true,
      translateY: { from: 4, to: 0 },
      scale: { from: 0.988, to: 1 },
    },
    collapsed: {
      enabled: true,
      opacity: { input: [0, 0.28], output: [1, 0] },
      translateY: { from: 0, to: -4 },
    },
    expandedSection: {
      enabled: true,
      opacity: { input: [0, 0.18, 1], output: [0, 0.55, 1] },
      translateY: { from: 10, to: 0 },
      scale: { from: 0.972, to: 1 },
    },
    detail: {
      enabled: true,
      opacity: { input: [0.22, 0.45, 1], output: [0, 0.5, 1] },
      translateY: { from: -6, to: 0, input: [0.22, 1] },
    },
    chevron: chevronRotateAndFade,
  },
};

/** Exaggerated dev-preview values so variants are easy to tell apart side-by-side. */
export const REVIEW_EXPAND_MOTION_AMPLIFIED_PRESETS: Record<
  Exclude<ReviewExpandMotionVariantId, 'header-morph'>,
  ReviewExpandMotionPreset
> = {
  'fade-only': {
    id: 'fade-only',
    useBinaryHeaderSwap: false,
    useCollapsedOverlay: true,
    shell: disabledLayer,
    collapsed: {
      enabled: true,
      opacity: { input: [0, 0.35], output: [1, 0] },
      translateY: { from: 0, to: -8 },
    },
    expandedSection: {
      enabled: true,
      opacity: { input: [0, 0.25, 1], output: [0, 0.45, 1] },
    },
    detail: {
      enabled: true,
      opacity: { input: [0.15, 1], output: [0, 1] },
    },
    chevron: chevronRotateAndFade,
  },
  'reveal-details': {
    id: 'reveal-details',
    useBinaryHeaderSwap: false,
    useCollapsedOverlay: true,
    shell: disabledLayer,
    collapsed: {
      enabled: true,
      opacity: { input: [0, 0.3], output: [1, 0] },
    },
    expandedSection: {
      enabled: true,
      opacity: { input: [0, 0.2, 1], output: [0, 0.5, 1] },
    },
    detail: {
      enabled: true,
      opacity: { input: [0.1, 1], output: [0, 1] },
      translateY: { from: 16, to: 0, input: [0.1, 1] },
    },
    chevron: chevronRotateAndFade,
  },
  'single-slide': {
    id: 'single-slide',
    useBinaryHeaderSwap: false,
    useCollapsedOverlay: true,
    shell: disabledLayer,
    collapsed: {
      enabled: true,
      opacity: { input: [0, 0.32], output: [1, 0] },
      translateY: { from: 0, to: -10 },
    },
    expandedSection: {
      enabled: true,
      opacity: { input: [0, 0.15, 1], output: [0, 0.6, 1] },
      translateY: { from: 14, to: 0 },
    },
    detail: disabledLayer,
    chevron: chevronRotateAndFade,
  },
  attenuated: {
    id: 'attenuated',
    useBinaryHeaderSwap: false,
    useCollapsedOverlay: true,
    shell: disabledLayer,
    collapsed: {
      enabled: true,
      opacity: { input: [0, 0.28], output: [1, 0] },
    },
    expandedSection: {
      enabled: true,
      opacity: { input: [0, 1], output: [0, 1] },
      translateY: { from: 12, to: 0 },
      scale: { from: 0.95, to: 1 },
    },
    detail: disabledLayer,
    chevron: chevronRotateAndFade,
  },
  current: {
    id: 'current',
    useBinaryHeaderSwap: false,
    useCollapsedOverlay: true,
    shell: {
      enabled: true,
      translateY: { from: 10, to: 0 },
      scale: { from: 0.96, to: 1 },
    },
    collapsed: {
      enabled: true,
      opacity: { input: [0, 0.32], output: [1, 0] },
      translateY: { from: 0, to: -10 },
    },
    expandedSection: {
      enabled: true,
      opacity: { input: [0, 0.2, 1], output: [0, 0.55, 1] },
      translateY: { from: 20, to: 0 },
      scale: { from: 0.94, to: 1 },
    },
    detail: {
      enabled: true,
      opacity: { input: [0.25, 0.5, 1], output: [0, 0.45, 1] },
      translateY: { from: -12, to: 0, input: [0.25, 1] },
    },
    chevron: chevronRotateAndFade,
  },
};

export type ReviewExpandMotionPresetOptions = {
  amplified?: boolean;
};

export function getReviewExpandMotionPreset(
  variantId: ReviewExpandMotionVariantId,
  options: ReviewExpandMotionPresetOptions = {}
): ReviewExpandMotionPreset | null {
  if (variantId === 'header-morph') {
    return null;
  }

  if (options.amplified) {
    return REVIEW_EXPAND_MOTION_AMPLIFIED_PRESETS[variantId];
  }

  return REVIEW_EXPAND_MOTION_PRESETS[variantId];
}

export function getReviewExpandMotionTiming(amplified: boolean) {
  return {
    enterMs: amplified ? REVIEW_EXPAND_MOTION_AMPLIFIED_ENTER_MS : REVIEW_EXPAND_MOTION_ENTER_MS,
    exitMs: amplified ? REVIEW_EXPAND_MOTION_AMPLIFIED_EXIT_MS : REVIEW_EXPAND_MOTION_EXIT_MS,
  };
}
