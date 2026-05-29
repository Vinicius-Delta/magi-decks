import type { ReviewChecklistAccordionTintStyles } from '../../components/review/ReviewChecklistAccordionItem';
import type { Card } from '../../types';

export type ReviewExpandMotionItemProps = {
  card: Card;
  itemNumber: number;
  isExpanded: boolean;
  isReducedMotion: boolean;
  tintStyles: ReviewChecklistAccordionTintStyles;
  onPress: (cardId: string) => void;
  testIDPrefix?: string;
};
