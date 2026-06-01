import AsyncStorage from '@react-native-async-storage/async-storage';
import { eraseAllUserData } from '../../storage/userDataReset';
import { initDeckState, markDeckCompleted, saveResponse, archiveResult, loadDeckState, getArchivedResult } from '../../storage/deckStorage';
import { getDeckById } from '../../data/decks';
import { markOnboardingSeen, hasSeenOnboarding } from '../../storage/onboardingStorage';
import { saveLocale, loadSavedLocale } from '../../storage/localeStorage';
import { saveSonicFeedbackPreference, loadSonicFeedbackPreference } from '../../storage/sonicFeedbackStorage';
import { recordDeckEntry, loadMetrics } from '../../storage/metricsStorage';
import { saveEntryRitualStoredState, loadEntryRitualStoredState } from '../../storage/entryRitualStorage';
import { cancelFocusReminder } from '../../notifications/entryRitualReminder';

jest.mock('../../notifications/entryRitualReminder', () => ({
  cancelFocusReminder: jest.fn(async () => {}),
}));

describe('eraseAllUserData', () => {
  beforeEach(async () => {
    jest.restoreAllMocks();
    await AsyncStorage.clear();
  });

  it('clears all user-owned local state and cancels any saved reminder', async () => {
    const deck = getDeckById('curriculo');

    if (!deck) {
      throw new Error('Expected curriculo deck to exist for reset test setup.');
    }

    await initDeckState(deck.id);
    await saveResponse(deck.id, deck.cards[0].id, 'ja-fiz');
    await markDeckCompleted(deck.id);
    await archiveResult(deck.id, [deck.cards[0].id]);
    await markOnboardingSeen();
    await saveLocale('en');
    await saveSonicFeedbackPreference(false);
    await recordDeckEntry(deck.id, true);
    await saveEntryRitualStoredState({
      unlockedAt: 123,
      rememberedLastStarted: {
        deckId: deck.id,
        cardId: deck.cards[0].id,
        dayKey: '2026-06-01',
      },
      dailyFocusLock: {
        dayKey: '2026-06-01',
        item: {
          deckId: deck.id,
          deckTitle: deck.title,
          cardId: deck.cards[0].id,
          tituloAcao: deck.cards[0].tituloAcao,
          dica: deck.cards[0].dica,
          passos: deck.cards[0].passos,
        },
      },
      focusReminder: {
        notificationId: 'reminder-id',
        scheduledFor: 123456,
        lock: {
          dayKey: '2026-06-01',
          deckId: deck.id,
          cardId: deck.cards[0].id,
        },
      },
    });

    await eraseAllUserData();

    expect(cancelFocusReminder).toHaveBeenCalledWith({
      notificationId: 'reminder-id',
      scheduledFor: 123456,
      lock: {
        dayKey: '2026-06-01',
        deckId: deck.id,
        cardId: deck.cards[0].id,
      },
    });
    await expect(loadDeckState(deck.id)).resolves.toBeNull();
    await expect(getArchivedResult(deck.id)).resolves.toBeNull();
    await expect(hasSeenOnboarding()).resolves.toBe(false);
    await expect(loadSavedLocale()).resolves.toBeNull();
    await expect(loadSonicFeedbackPreference()).resolves.toBe(true);
    await expect(loadMetrics()).resolves.toMatchObject({
      deckStarts: {},
      deckCompletions: {},
      crossDeckEngagements: 0,
    });
    await expect(loadEntryRitualStoredState()).resolves.toEqual({
      unlockedAt: null,
      rememberedLastStarted: null,
      dailyFocusLock: null,
      focusReminder: null,
    });
  });
});
