import type { PreviewFlaggedCard } from './reviewPreviewData';

export type ReviewLayoutTintStyles = {
  reviewItem: { backgroundColor: string; borderColor: string };
  priorityMeta: { backgroundColor: string; borderColor: string };
  stepBadge: { backgroundColor: string; borderColor: string };
  itemIndex: { color: string };
  chipActive: { backgroundColor: string; borderColor: string };
  chipIdle: { backgroundColor: string; borderColor: string };
};

export type ReviewLayoutProps = {
  cards: PreviewFlaggedCard[];
  tintStyles: ReviewLayoutTintStyles;
  isReducedMotion: boolean;
};
