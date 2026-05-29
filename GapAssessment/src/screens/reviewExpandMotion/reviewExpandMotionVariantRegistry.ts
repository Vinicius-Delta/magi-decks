import type React from 'react';
import type { ReviewExpandMotionVariantId } from './reviewExpandMotionTypes';
import { ReviewExpandMotionProductionItem } from './variants/ReviewExpandMotionProductionItem';
import { ReviewExpandMotionSlideSheetItem } from './variants/ReviewExpandMotionSlideSheetItem';
import { ReviewExpandMotionStaggerItem } from './variants/ReviewExpandMotionStaggerItem';
import { ReviewExpandMotionSwipeItem } from './variants/ReviewExpandMotionSwipeItem';
import { ReviewExpandMotionUnfoldItem } from './variants/ReviewExpandMotionUnfoldItem';
import { ReviewExpandMotionZoomItem } from './variants/ReviewExpandMotionZoomItem';

export const REVIEW_EXPAND_MOTION_VARIANT_COMPONENTS = {
  unfold: ReviewExpandMotionUnfoldItem,
  stagger: ReviewExpandMotionStaggerItem,
  'slide-sheet': ReviewExpandMotionSlideSheetItem,
  zoom: ReviewExpandMotionZoomItem,
  swipe: ReviewExpandMotionSwipeItem,
  production: ReviewExpandMotionProductionItem,
} as const satisfies Record<
  ReviewExpandMotionVariantId,
  React.ComponentType<import('./reviewExpandMotionItemProps').ReviewExpandMotionItemProps>
>;
