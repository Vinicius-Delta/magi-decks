export type ReviewExpandMotionVariantId =
  | 'unfold'
  | 'stagger'
  | 'slide-sheet'
  | 'zoom'
  | 'swipe'
  | 'production';

export type ReviewExpandMotionVariantOption = {
  id: ReviewExpandMotionVariantId;
  label: string;
  description: string;
};

export const REVIEW_EXPAND_MOTION_VARIANTS: ReviewExpandMotionVariantOption[] = [
  {
    id: 'production',
    label: 'Production · Swipe accordion',
    description: 'Selected production motion. Matches ReviewScreen exactly: collapsed row exits left and content slides in.',
  },
  {
    id: 'unfold',
    label: 'Experiment · Unfold',
    description: 'Experiment only. Body scales open from the header like a curtain.',
  },
  {
    id: 'stagger',
    label: 'Experiment · Stagger',
    description: 'Experiment only. Meta, title and details cascade in sequence.',
  },
  {
    id: 'slide-sheet',
    label: 'Experiment · Slide sheet',
    description: 'Experiment only. Collapsed row exits up while content rises from below.',
  },
  {
    id: 'zoom',
    label: 'Experiment · Zoom',
    description: 'Experiment only. Card pops larger while the expanded block zooms into focus.',
  },
  {
    id: 'swipe',
    label: 'Experiment · Swipe',
    description: 'Experiment only. Collapsed row exits left and the expanded panel slides in with a softer inner cascade.',
  },
];

export const DEFAULT_REVIEW_EXPAND_MOTION_VARIANT: ReviewExpandMotionVariantId = 'production';
