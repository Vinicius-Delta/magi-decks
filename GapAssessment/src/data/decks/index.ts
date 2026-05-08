import { curriculoCards } from './curriculo';
import { portfolioCards } from './portfolio';
import type { Deck } from '../../types';

export const decks: Deck[] = [
  {
    id: 'curriculo',
    title: 'Currículo',
    cards: curriculoCards,
  },
  {
    id: 'portfolio',
    title: 'Portfólio',
    cards: portfolioCards,
  },
];

export function getDeckById(id: string): Deck | undefined {
  return decks.find((d) => d.id === id);
}
