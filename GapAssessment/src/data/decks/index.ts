import { generatedDecks } from './generated';
import type { Deck } from '../../types';

const DECK_CATALOG_ORDER: Record<string, number> = {
  curriculo: 0,
  portfolio: 1,
  linkedin: 2,
};

export const decks: Deck[] = [...generatedDecks].sort((left, right) => {
  const leftOrder = DECK_CATALOG_ORDER[left.id] ?? Number.MAX_SAFE_INTEGER;
  const rightOrder = DECK_CATALOG_ORDER[right.id] ?? Number.MAX_SAFE_INTEGER;

  return leftOrder - rightOrder || left.title.localeCompare(right.title);
});

export function getDeckById(id: string): Deck | undefined {
  return decks.find((d) => d.id === id);
}
