export type ReviewExpandMotionVariantId =
  | 'current'
  | 'fade-only'
  | 'reveal-details'
  | 'single-slide'
  | 'header-morph'
  | 'attenuated';

export type ReviewExpandMotionVariantOption = {
  id: ReviewExpandMotionVariantId;
  label: string;
};

export const REVIEW_EXPAND_MOTION_VARIANTS: ReviewExpandMotionVariantOption[] = [
  { id: 'fade-only', label: '1 · Fade only' },
  { id: 'reveal-details', label: '2 · Reveal details' },
  { id: 'single-slide', label: '3 · Single slide' },
  { id: 'header-morph', label: '4 · Header morph' },
  { id: 'attenuated', label: '5 · Attenuated scale' },
  { id: 'current', label: 'Current (production)' },
];

export const DEFAULT_REVIEW_EXPAND_MOTION_VARIANT: ReviewExpandMotionVariantId = 'fade-only';
