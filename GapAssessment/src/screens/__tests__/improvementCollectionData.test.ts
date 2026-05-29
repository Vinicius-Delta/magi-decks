import AsyncStorage from '@react-native-async-storage/async-storage';

import { archiveResult, initDeckState, markDeckCompleted, markDeckStarted, saveResponse } from '../../storage/deckStorage';
import type { Deck, DeckState } from '../../types';
import { buildImprovementCollectionSnapshot, loadImprovementCollection } from '../improvementCollectionData';

describe('improvementCollectionData', () => {
  beforeEach(async () => {
    jest.restoreAllMocks();
    await AsyncStorage.clear();
  });

  it('matches saved answers by card id even when card order and localized content change', () => {
    const decks: Deck[] = [
      {
        id: 'curriculo',
        title: 'Resume',
        cards: [
          {
            id: 'card-2',
            affirmacao: 'Localized prompt moved to the top',
              tituloAcao: 'Localized action moved to the top',
            dica: 'Updated hint',
            passos: ['step 2'],
          },
          {
            id: 'card-1',
            affirmacao: 'Localized prompt moved down',
              tituloAcao: 'Localized action moved down',
            dica: 'Updated hint 1',
            passos: ['step 1'],
          },
        ],
      },
    ];
    const deckStates: Record<string, DeckState> = {
      curriculo: {
        deckId: 'curriculo',
        answers: {
          'card-1': {
            cardId: 'card-1',
            response: 'preciso-melhorar',
            timestamp: 10,
          },
        },
        startedAt: 1,
        completedAt: null,
        archivedAt: null,
      },
    };

    expect(buildImprovementCollectionSnapshot(decks, deckStates)).toEqual({
      hasSavedAnswers: true,
      items: [
        {
          deckId: 'curriculo',
          deckTitle: 'Resume',
          cardId: 'card-1',
          tituloAcao: 'Localized action moved down',
          dica: 'Updated hint 1',
          passos: ['step 1'],
        },
      ],
    });
  });

  it('includes flagged answered cards from incomplete decks and excludes unanswered future cards', async () => {
    await markDeckStarted('portfolio');
    await saveResponse('portfolio', 'portfolio-1', 'preciso-melhorar');
    await saveResponse('portfolio', 'portfolio-2', 'ja-fiz');

    await expect(loadImprovementCollection('pt-BR')).resolves.toMatchObject({
      hasSavedAnswers: true,
      items: [
        {
          deckId: 'portfolio',
          cardId: 'portfolio-1',
        },
      ],
    });
  });

  it('removes a card when its latest saved response changes from flagged to confirmed', async () => {
    await initDeckState('linkedin');
    await saveResponse('linkedin', 'linkedin-1', 'preciso-melhorar');
    await saveResponse('linkedin', 'linkedin-1', 'ja-fiz');

    await expect(loadImprovementCollection('pt-BR')).resolves.toEqual({
      hasSavedAnswers: true,
      items: [],
    });
  });

  it('excludes archived results once the deck has been reset after archiving', async () => {
    await initDeckState('curriculo');
    await saveResponse('curriculo', 'curriculo-1', 'preciso-melhorar');
    await markDeckCompleted('curriculo');
    await archiveResult('curriculo', ['curriculo-1']);

    await expect(loadImprovementCollection('pt-BR')).resolves.toEqual({
      hasSavedAnswers: false,
      items: [],
    });
  });

  it('keeps Improve locked when a deck was only started without any saved answers', () => {
    const decks: Deck[] = [
      {
        id: 'curriculo',
        title: 'Resume',
        cards: [
          {
            id: 'card-1',
            affirmacao: 'Prompt',
            tituloAcao: 'Action title',
            dica: 'Hint',
            passos: ['step 1'],
          },
        ],
      },
    ];
    const deckStates: Record<string, DeckState> = {
      curriculo: {
        deckId: 'curriculo',
        answers: {},
        startedAt: 1,
        completedAt: null,
        archivedAt: null,
      },
    };

    expect(buildImprovementCollectionSnapshot(decks, deckStates)).toEqual({
      hasSavedAnswers: false,
      items: [],
    });
  });

  it('preserves deck catalog order, original card order, and ignores non-visible deck states', () => {
    const decks: Deck[] = [
      {
        id: 'deck-b',
        title: 'Deck B',
        cards: [
          {
            id: 'b-1',
            affirmacao: 'B1',
            tituloAcao: 'Do B1',
            dica: 'hint b1',
            passos: ['b1'],
          },
          {
            id: 'b-2',
            affirmacao: 'B2',
            tituloAcao: 'Do B2',
            dica: 'hint b2',
            passos: ['b2'],
          },
        ],
      },
      {
        id: 'deck-a',
        title: 'Deck A',
        cards: [
          {
            id: 'a-1',
            affirmacao: 'A1',
            tituloAcao: 'Do A1',
            dica: 'hint a1',
            passos: ['a1'],
          },
          {
            id: 'a-2',
            affirmacao: 'A2',
            tituloAcao: 'Do A2',
            dica: 'hint a2',
            passos: ['a2'],
          },
        ],
      },
    ];
    const deckStates: Record<string, DeckState> = {
      'deck-a': {
        deckId: 'deck-a',
        answers: {
          'a-2': {
            cardId: 'a-2',
            response: 'preciso-melhorar',
            timestamp: 20,
          },
          'a-1': {
            cardId: 'a-1',
            response: 'preciso-melhorar',
            timestamp: 10,
          },
        },
        startedAt: 1,
        completedAt: null,
        archivedAt: null,
      },
      'deck-b': {
        deckId: 'deck-b',
        answers: {
          'b-2': {
            cardId: 'b-2',
            response: 'preciso-melhorar',
            timestamp: 40,
          },
        },
        startedAt: 1,
        completedAt: null,
        archivedAt: null,
      },
      hidden: {
        deckId: 'hidden',
        answers: {
          'hidden-1': {
            cardId: 'hidden-1',
            response: 'preciso-melhorar',
            timestamp: 1,
          },
        },
        startedAt: 1,
        completedAt: null,
        archivedAt: null,
      },
    };

    expect(buildImprovementCollectionSnapshot(decks, deckStates).items.map((item) => item.cardId)).toEqual([
      'b-2',
      'a-1',
      'a-2',
    ]);
  });
});