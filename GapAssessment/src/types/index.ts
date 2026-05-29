export type CardResponse = 'ja-fiz' | 'preciso-melhorar';

export interface Card {
  id: string;
  affirmacao: string;
  tituloAcao: string;
  dica: string;
  passos: string[];
}

export interface Deck {
  id: string;
  title: string;
  cards: Card[];
}

export interface CardAnswer {
  cardId: string;
  response: CardResponse;
  timestamp: number;
}

export interface DeckState {
  deckId: string;
  answers: Record<string, CardAnswer>; // cardId -> answer
  startedAt: number | null;
  completedAt: number | null;
  archivedAt: number | null;
}

export interface AppMetrics {
  deckStarts: Record<string, number>; // deckId -> count
  deckCompletions: Record<string, number>; // deckId -> count
  crossDeckEngagements: number;
}

export interface ArchivedResult {
  deckId: string;
  completedAt: number;
  flaggedCards: string[]; // card IDs that were "preciso melhorar"
  archivedAt: number;
}
