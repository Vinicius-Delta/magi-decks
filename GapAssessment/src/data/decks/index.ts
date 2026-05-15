import { generatedDecks } from './generated';
import type { Deck } from '../../types';

export const decks: Deck[] = generatedDecks;

export function getDeckById(id: string): Deck | undefined {
  return decks.find((d) => d.id === id);
}
