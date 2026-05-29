import { getDeckById } from '../../data/decks';
import type { Locale } from '../../i18n/types';
import type { Card, CardAnswer } from '../../types';
import { COLORS } from '../../theme/tokens';

export const REVIEW_PREVIEW_DECK_ID = 'curriculo';

const FLAGGED_CARD_IDS = ['curriculo-1', 'curriculo-3', 'curriculo-5', 'curriculo-7'];

export interface PreviewFlaggedCard extends Card {
  answer: CardAnswer;
}

export const REVIEW_PREVIEW_DECK_THEMES = {
  curriculo: {
    surface: COLORS.curriculoSurface,
    surfaceMuted: COLORS.curriculoSurfaceMuted,
    border: COLORS.curriculoBorder,
    accent: COLORS.curriculoAccent,
  },
  portfolio: {
    surface: COLORS.portfolioSurface,
    surfaceMuted: COLORS.portfolioSurfaceMuted,
    border: COLORS.portfolioBorder,
    accent: COLORS.portfolioAccent,
  },
  linkedin: {
    surface: COLORS.linkedinSurface,
    surfaceMuted: COLORS.linkedinSurfaceMuted,
    border: COLORS.linkedinBorder,
    accent: COLORS.linkedinAccent,
  },
} as const;

export function getReviewPreviewFlaggedCards(locale: Locale): PreviewFlaggedCard[] {
  const deck = getDeckById(REVIEW_PREVIEW_DECK_ID, locale);
  if (!deck) {
    return [];
  }

  const flaggedIds = new Set(FLAGGED_CARD_IDS);
  const timestamp = Date.now();

  return deck.cards
    .filter((card) => flaggedIds.has(card.id))
    .map((card, index) => ({
      ...card,
      answer: {
        cardId: card.id,
        response: 'preciso-melhorar',
        timestamp: timestamp + index,
      },
    }));
}
