import type { Card } from '../../types';
import { ReviewFlaggedItemExpandedContent } from '../../components/review/ReviewFlaggedItemExpandedContent';
import { ReviewFlaggedItemMeta } from '../../components/review/ReviewFlaggedItemMeta';

export { ReviewFlaggedItemMeta as ReviewPreviewItemMeta };

type ReviewPreviewItemContentProps = {
  card: Card;
  stepBadgeTintStyle: { backgroundColor: string; borderColor: string };
};

export function ReviewPreviewItemContent({ card, stepBadgeTintStyle }: ReviewPreviewItemContentProps) {
  return (
    <ReviewFlaggedItemExpandedContent
      card={card}
      stepBadgeTintStyle={stepBadgeTintStyle}
      testID={`review-preview-item-content-${card.id}`}
    />
  );
}
