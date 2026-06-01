import { getDecks } from '../data/decks';
import { cancelFocusReminder } from '../notifications/entryRitualReminder';
import { clearAllMetrics } from './metricsStorage';
import { clearDeckStorage } from './deckStorage';
import { clearSavedLocale } from './localeStorage';
import { resetOnboardingSeen } from './onboardingStorage';
import { clearSonicFeedbackPreference } from './sonicFeedbackStorage';
import { loadEntryRitualStoredState, resetEntryRitualStoredState } from './entryRitualStorage';

export async function eraseAllUserData(): Promise<void> {
  try {
    const decks = getDecks();
    const entryRitualState = await loadEntryRitualStoredState();

    await cancelFocusReminder(entryRitualState.focusReminder);

    await Promise.all(decks.map((deck) => clearDeckStorage(deck.id)));
    await Promise.all([
      resetOnboardingSeen(),
      clearSavedLocale(),
      clearSonicFeedbackPreference(),
      clearAllMetrics(),
      resetEntryRitualStoredState(),
    ]);
  } catch (error) {
    console.error('Failed to erase user data:', error);
    throw error;
  }
}
