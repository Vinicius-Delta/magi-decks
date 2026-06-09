import { getDecks } from '../data/decks';
import { cancelFocusReminder } from '../notifications/focusLensReminder';
import { clearAllMetrics } from './metricsStorage';
import { clearDeckStorage } from './deckStorage';
import { clearSavedLocale } from './localeStorage';
import { resetOnboardingSeen } from './onboardingStorage';
import { clearSonicFeedbackPreference } from './sonicFeedbackStorage';
import { loadFocusLensStoredState, resetFocusLensStoredState } from './focusLensStorage';

export async function eraseAllUserData(): Promise<void> {
  try {
    const decks = getDecks();
    const focusLensState = await loadFocusLensStoredState();

    await cancelFocusReminder(focusLensState.focusReminder);

    await Promise.all(decks.map((deck) => clearDeckStorage(deck.id)));
    await Promise.all([
      resetOnboardingSeen(),
      clearSavedLocale(),
      clearSonicFeedbackPreference(),
      clearAllMetrics(),
      resetFocusLensStoredState(),
    ]);
  } catch (error) {
    console.error('Failed to erase user data:', error);
    throw error;
  }
}
