import React from 'react';
import { ReviewChecklistAccordionItem } from '../../../components/review/ReviewChecklistAccordionItem';
import type { ReviewExpandMotionItemProps } from '../reviewExpandMotionItemProps';

export const ReviewExpandMotionSwipeItem = React.memo(function ReviewExpandMotionSwipeItem(
  props: ReviewExpandMotionItemProps
) {
  return <ReviewChecklistAccordionItem {...props} testIDPrefix="review-expand-motion-row" />;
});
