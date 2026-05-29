import React from 'react';
import { ReviewChecklistAccordionItem } from '../../../components/review/ReviewChecklistAccordionItem';
import type { ReviewExpandMotionItemProps } from '../reviewExpandMotionItemProps';

export const ReviewExpandMotionProductionItem = React.memo(function ReviewExpandMotionProductionItem(
  props: ReviewExpandMotionItemProps
) {
  return <ReviewChecklistAccordionItem {...props} testIDPrefix="review-expand-motion-row" />;
});
