import { getDecks } from '../data/decks';
import type { Locale } from '../i18n/types';
import { loadDeckStates } from '../storage/deckStorage';
import type { Deck, DeckState } from '../types';

export type ImprovementCollectionItem = {
  deckId: string;
  deckTitle: string;
  cardId: string;
  tituloAcao: string;
  dica: string;
  passos: string[];
};

export type ImprovementCollectionSnapshot = {
  hasSavedAnswers: boolean;
  items: ImprovementCollectionItem[];
};

function hasDeckSavedAnswers(state: DeckState | undefined): boolean {
  if (!state) {
    return false;
  }

  return Object.keys(state.answers).length > 0;
}

export function buildImprovementCollectionSnapshot(
  decks: Deck[],
  deckStates: Record<string, DeckState>
): ImprovementCollectionSnapshot {
  const items: ImprovementCollectionItem[] = [];
  let hasSavedAnswers = false;

  for (const deck of decks) {
    const state = deckStates[deck.id];

    if (!hasSavedAnswers && hasDeckSavedAnswers(state)) {
      hasSavedAnswers = true;
    }

    if (!state) {
      continue;
    }

    for (const card of deck.cards) {
      const answer = state.answers[card.id];

      if (answer?.response !== 'preciso-melhorar') {
        continue;
      }

      items.push({
        deckId: deck.id,
        deckTitle: deck.title,
        cardId: card.id,
        tituloAcao: card.tituloAcao,
        dica: card.dica,
        passos: card.passos,
      });
    }
  }

  return {
    hasSavedAnswers,
    items,
  };
}

export async function loadImprovementCollection(locale: Locale): Promise<ImprovementCollectionSnapshot> {
  const decks = getDecks(locale);
  const deckStates = await loadDeckStates(decks.map((deck) => deck.id));
  return buildImprovementCollectionSnapshot(decks, deckStates);
}