import { useMemo } from 'react';
import { COLORS, withAlpha } from '../../theme/tokens';
import { REVIEW_PREVIEW_DECK_ID, REVIEW_PREVIEW_DECK_THEMES } from './reviewPreviewData';

export function useReviewPreviewDeckTintStyles() {
  const reviewDeckTheme =
    REVIEW_PREVIEW_DECK_THEMES[REVIEW_PREVIEW_DECK_ID as keyof typeof REVIEW_PREVIEW_DECK_THEMES]
    ?? REVIEW_PREVIEW_DECK_THEMES.curriculo;

  return useMemo(
    () => ({
      reviewItem: {
        backgroundColor: withAlpha(COLORS.surface, 0.96),
        borderColor: withAlpha(reviewDeckTheme.border, 0.34),
      },
      priorityMeta: {
        backgroundColor: withAlpha(reviewDeckTheme.surfaceMuted, 0.22),
        borderColor: withAlpha(reviewDeckTheme.border, 0.34),
      },
      stepBadge: {
        backgroundColor: withAlpha(reviewDeckTheme.surfaceMuted, 0.3),
        borderColor: withAlpha(reviewDeckTheme.border, 0.38),
      },
      itemIndex: {
        color: withAlpha(reviewDeckTheme.accent, 0.72),
      },
      chipActive: {
        backgroundColor: withAlpha(reviewDeckTheme.surfaceMuted, 0.45),
        borderColor: withAlpha(reviewDeckTheme.border, 0.5),
      },
      chipIdle: {
        backgroundColor: withAlpha(COLORS.surface, 0.92),
        borderColor: withAlpha(reviewDeckTheme.border, 0.28),
      },
    }),
    [reviewDeckTheme]
  );
}
