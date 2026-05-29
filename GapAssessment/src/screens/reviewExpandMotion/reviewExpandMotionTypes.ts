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
  { id: 'unfold', label: '1 · Unfold', description: 'Body scales open from the header like a curtain' },
  { id: 'stagger', label: '2 · Stagger', description: 'Meta, title and details cascade in sequence' },
  { id: 'slide-sheet', label: '3 · Slide sheet', description: 'Collapsed row exits up; content rises from below' },
  { id: 'zoom', label: '4 · Zoom', description: 'Card pops larger; expanded block zooms into focus' },
  { id: 'swipe', label: '5 · Swipe', description: 'Collapsed row exits left; expanded panel slides in with a soft inner cascade' },
  {
    id: 'production',
    label: 'Production',
    description: 'Same swipe accordion motion as ReviewScreen (collapsed exits left, content slides in)',
  },
];

export const DEFAULT_REVIEW_EXPAND_MOTION_VARIANT: ReviewExpandMotionVariantId = 'unfold';
