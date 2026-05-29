import { generatedDecks } from '../generated';
import { generatedDecksEn } from '../generatedEn';
import { getDecks, getDeckById } from '..';

describe('bilingual deck content parity', () => {
  it('pt-BR and en have the same number of decks', () => {
    expect(generatedDecksEn.length).toBe(generatedDecks.length);
  });

  it('pt-BR and en have the same deck IDs in the same order', () => {
    const ptIds = generatedDecks.map((d) => d.id);
    const enIds = generatedDecksEn.map((d) => d.id);
    expect(enIds).toEqual(ptIds);
  });

  it('each deck has the same number of cards in both locales', () => {
    for (const ptDeck of generatedDecks) {
      const enDeck = generatedDecksEn.find((d) => d.id === ptDeck.id);
      expect(enDeck).toBeDefined();
      expect(enDeck!.cards.length).toBe(ptDeck.cards.length);
    }
  });

  it('each card has the same ID in both locales', () => {
    for (const ptDeck of generatedDecks) {
      const enDeck = generatedDecksEn.find((d) => d.id === ptDeck.id)!;
      const ptCardIds = ptDeck.cards.map((c) => c.id);
      const enCardIds = enDeck.cards.map((c) => c.id);
      expect(enCardIds).toEqual(ptCardIds);
    }
  });

  it('each localized card carries both title variants', () => {
    for (const deck of [...generatedDecks, ...generatedDecksEn]) {
      for (const card of deck.cards) {
        expect(card.affirmacao).toEqual(expect.any(String));
        expect(card.affirmacao.length).toBeGreaterThan(0);
        expect(card.tituloAcao).toEqual(expect.any(String));
        expect(card.tituloAcao.length).toBeGreaterThan(0);
      }
    }
  });

  it('getDecks returns pt-BR content by default', () => {
    const ptDecks = getDecks('pt-BR');
    expect(ptDecks[0].title).toBe(generatedDecks.find((d) => d.id === ptDecks[0].id)!.title);
  });

  it('getDecks returns en content for en locale', () => {
    const enDecks = getDecks('en');
    const enDeck = enDecks.find((d) => d.id === 'curriculo');
    expect(enDeck).toEqual(generatedDecksEn.find((d) => d.id === 'curriculo'));
  });

  it('getDeckById returns deck for both locales', () => {
    const ptDeck = getDeckById('curriculo', 'pt-BR');
    const enDeck = getDeckById('curriculo', 'en');
    expect(ptDeck).toBeDefined();
    expect(enDeck).toBeDefined();
    expect(ptDeck!.id).toBe(enDeck!.id);
    expect(ptDeck!.title).not.toBe(enDeck!.title);
    expect(ptDeck!.cards[0].tituloAcao).toEqual(expect.any(String));
    expect(enDeck!.cards[0].tituloAcao).toEqual(expect.any(String));
  });

  it('getDeckById returns undefined for unknown id in both locales', () => {
    expect(getDeckById('unknown', 'pt-BR')).toBeUndefined();
    expect(getDeckById('unknown', 'en')).toBeUndefined();
  });
});
