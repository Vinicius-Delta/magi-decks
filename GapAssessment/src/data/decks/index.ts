import { generatedDecks } from './generated';
import { generatedDecksEn } from './generatedEn';
import type { Deck } from '../../types';
import type { Locale } from '../../i18n/types';

const DECK_CATALOG_ORDER: Record<string, number> = {
  curriculo: 0,
  portfolio: 1,
  linkedin: 2,
};

function sortDecks(source: Deck[]): Deck[] {
  return [...source].sort((left, right) => {
    const leftOrder = DECK_CATALOG_ORDER[left.id] ?? Number.MAX_SAFE_INTEGER;
    const rightOrder = DECK_CATALOG_ORDER[right.id] ?? Number.MAX_SAFE_INTEGER;
    return leftOrder - rightOrder || left.title.localeCompare(right.title);
  });
}

const decksByLocale: Record<Locale, Deck[]> = {
  'pt-BR': sortDecks(generatedDecks),
  'en': sortDecks(generatedDecksEn),
};

// Default export for backward compatibility (pt-BR)
export const decks: Deck[] = decksByLocale['pt-BR'];

export function getDecks(locale: Locale = 'pt-BR'): Deck[] {
  return decksByLocale[locale] ?? decksByLocale['pt-BR'];
}

export function getDeckById(id: string, locale: Locale = 'pt-BR'): Deck | undefined {
  return getDecks(locale).find((d) => d.id === id);
}

