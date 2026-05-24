import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  clearAllMetrics,
  loadMetrics,
  recordCompletion,
  recordCrossDeckEngagement,
  recordDeckEntry,
  recordStart,
} from '../metricsStorage';

describe('metricsStorage', () => {
  beforeEach(async () => {
    jest.restoreAllMocks();
    await AsyncStorage.clear();
  });

  it('records starts, completions, and cross-deck engagement', async () => {
    await recordStart('curriculo');
    await recordStart('curriculo');
    await recordCompletion('curriculo');
    await recordCrossDeckEngagement();

    await expect(loadMetrics()).resolves.toEqual({
      deckStarts: { curriculo: 2 },
      deckCompletions: { curriculo: 1 },
      crossDeckEngagements: 1,
    });
  });

  it('returns a fresh default metrics object when storage is empty', async () => {
    const metrics = await loadMetrics();
    metrics.deckStarts.curriculo = 1;

    await expect(loadMetrics()).resolves.toEqual({
      deckStarts: {},
      deckCompletions: {},
      crossDeckEngagements: 0,
    });
  });

  it('clears stored metrics', async () => {
    await recordStart('portfolio');
    await clearAllMetrics();

    await expect(loadMetrics()).resolves.toEqual({
      deckStarts: {},
      deckCompletions: {},
      crossDeckEngagements: 0,
    });
  });

  it('records a deck entry with cross-deck engagement in one update path', async () => {
    await recordDeckEntry('linkedin', true);

    await expect(loadMetrics()).resolves.toEqual({
      deckStarts: { linkedin: 1 },
      deckCompletions: {},
      crossDeckEngagements: 1,
    });
  });
});
