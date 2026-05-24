import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  archiveResult,
  deleteResponseAndReturnState,
  deleteResponse,
  getArchivedResult,
  initDeckState,
  loadDeckState,
  loadDeckStates,
  markDeckCompleted,
  markDeckStarted,
  saveResponseAndReturnState,
  saveResponse,
} from '../deckStorage';

describe('deckStorage', () => {
  beforeEach(async () => {
    jest.restoreAllMocks();
    await AsyncStorage.clear();
  });

  it('initializes and saves responses for a deck', async () => {
    jest.spyOn(Date, 'now').mockReturnValue(1700000000000);

    await initDeckState('curriculo');
    await saveResponse('curriculo', 'card-1', 'ja-fiz');

    await expect(loadDeckState('curriculo')).resolves.toEqual({
      deckId: 'curriculo',
      answers: {
        'card-1': {
          cardId: 'card-1',
          response: 'ja-fiz',
          timestamp: 1700000000000,
        },
      },
      startedAt: null,
      completedAt: null,
      archivedAt: null,
    });
  });

  it('deletes a saved response from a deck', async () => {
    jest
      .spyOn(Date, 'now')
      .mockReturnValueOnce(1700000000000)
      .mockReturnValueOnce(1700000000100);

    await initDeckState('curriculo');
    await saveResponse('curriculo', 'card-1', 'ja-fiz');
    await saveResponse('curriculo', 'card-2', 'preciso-melhorar');
    await deleteResponse('curriculo', 'card-2');

    await expect(loadDeckState('curriculo')).resolves.toEqual({
      deckId: 'curriculo',
      answers: {
        'card-1': {
          cardId: 'card-1',
          response: 'ja-fiz',
          timestamp: 1700000000000,
        },
      },
      startedAt: null,
      completedAt: null,
      archivedAt: null,
    });
  });

  it('loads multiple deck states in one read path', async () => {
    await initDeckState('curriculo');
    await initDeckState('portfolio');

    await expect(loadDeckStates(['curriculo', 'portfolio', 'linkedin'])).resolves.toEqual({
      curriculo: {
        deckId: 'curriculo',
        answers: {},
        startedAt: null,
        completedAt: null,
        archivedAt: null,
      },
      portfolio: {
        deckId: 'portfolio',
        answers: {},
        startedAt: null,
        completedAt: null,
        archivedAt: null,
      },
    });
  });

  it('returns updated state from single-pass save and delete helpers', async () => {
    jest
      .spyOn(Date, 'now')
      .mockReturnValueOnce(1700000000000)
      .mockReturnValueOnce(1700000000100);

    await initDeckState('curriculo');

    await expect(saveResponseAndReturnState('curriculo', 'card-1', 'ja-fiz')).resolves.toEqual({
      deckId: 'curriculo',
      answers: {
        'card-1': {
          cardId: 'card-1',
          response: 'ja-fiz',
          timestamp: 1700000000000,
        },
      },
      startedAt: null,
      completedAt: null,
      archivedAt: null,
    });

    await expect(deleteResponseAndReturnState('curriculo', 'card-1')).resolves.toEqual({
      deletedAnswer: {
        cardId: 'card-1',
        response: 'ja-fiz',
        timestamp: 1700000000000,
      },
      state: {
        deckId: 'curriculo',
        answers: {},
        startedAt: null,
        completedAt: null,
        archivedAt: null,
      },
    });
  });

  it('marks a deck started only once and can later complete it', async () => {
    jest
      .spyOn(Date, 'now')
      .mockReturnValueOnce(1700000000000)
      .mockReturnValueOnce(1700000000100)
      .mockReturnValueOnce(1700000000200);

    await markDeckStarted('portfolio');
    await markDeckStarted('portfolio');
    await markDeckCompleted('portfolio');

    await expect(loadDeckState('portfolio')).resolves.toEqual({
      deckId: 'portfolio',
      answers: {},
      startedAt: 1700000000000,
      completedAt: 1700000000100,
      archivedAt: null,
    });
  });

  it('archives a completed result and resets current state', async () => {
    jest
      .spyOn(Date, 'now')
      .mockReturnValueOnce(1700000000000)
      .mockReturnValueOnce(1700000000100)
      .mockReturnValueOnce(1700000000200)
      .mockReturnValueOnce(1700000000300);

    await initDeckState('curriculo');
    await saveResponse('curriculo', 'card-1', 'preciso-melhorar');
    await markDeckCompleted('curriculo');
    await archiveResult('curriculo', ['card-1']);

    await expect(getArchivedResult('curriculo')).resolves.toEqual({
      deckId: 'curriculo',
      completedAt: 1700000000100,
      flaggedCards: ['card-1'],
      archivedAt: 1700000000200,
    });

    await expect(loadDeckState('curriculo')).resolves.toEqual({
      deckId: 'curriculo',
      answers: {},
      startedAt: null,
      completedAt: null,
      archivedAt: null,
    });
  });
});
