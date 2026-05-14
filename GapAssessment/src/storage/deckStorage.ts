import AsyncStorage from '@react-native-async-storage/async-storage';
import type { DeckState, CardAnswer, CardResponse, ArchivedResult } from '../types';

const DECK_STATE_KEY = (deckId: string) => `deck_state_${deckId}`;
const ARCHIVED_KEY = (deckId: string) => `archived_${deckId}`;
const METRICS_KEY = 'app_metrics';

export async function saveResponse(
  deckId: string,
  cardId: string,
  response: CardResponse
): Promise<void> {
  try {
    const state = await loadDeckState(deckId);
    if (!state) {
      throw new Error(`Deck state not found for ${deckId}`);
    }

    const answer: CardAnswer = {
      cardId,
      response,
      timestamp: Date.now(),
    };

    state.answers[cardId] = answer;
    await AsyncStorage.setItem(DECK_STATE_KEY(deckId), JSON.stringify(state));
  } catch (error) {
    console.error('Failed to save response:', error);
    throw error;
  }
}

export async function deleteResponse(deckId: string, cardId: string): Promise<void> {
  try {
    const state = await loadDeckState(deckId);
    if (!state) {
      throw new Error(`Deck state not found for ${deckId}`);
    }

    delete state.answers[cardId];
    await AsyncStorage.setItem(DECK_STATE_KEY(deckId), JSON.stringify(state));
  } catch (error) {
    console.error('Failed to delete response:', error);
    throw error;
  }
}

export async function loadDeckState(deckId: string): Promise<DeckState | null> {
  try {
    const raw = await AsyncStorage.getItem(DECK_STATE_KEY(deckId));
    if (!raw) return null;
    return JSON.parse(raw) as DeckState;
  } catch (error) {
    console.error('Failed to load deck state:', error);
    return null;
  }
}

export async function initDeckState(deckId: string): Promise<DeckState> {
  const state: DeckState = {
    deckId,
    answers: {},
    startedAt: null,
    completedAt: null,
    archivedAt: null,
  };
  await AsyncStorage.setItem(DECK_STATE_KEY(deckId), JSON.stringify(state));
  return state;
}

export async function resetDeck(deckId: string): Promise<DeckState> {
  const state: DeckState = {
    deckId,
    answers: {},
    startedAt: null,
    completedAt: null,
    archivedAt: null,
  };
  await AsyncStorage.setItem(DECK_STATE_KEY(deckId), JSON.stringify(state));
  return state;
}

export async function archiveResult(deckId: string, flaggedCards: string[]): Promise<void> {
  try {
    const state = await loadDeckState(deckId);
    if (!state || !state.completedAt) return;

    const archived: ArchivedResult = {
      deckId,
      completedAt: state.completedAt,
      flaggedCards,
      archivedAt: Date.now(),
    };

    await AsyncStorage.setItem(ARCHIVED_KEY(deckId), JSON.stringify(archived));

    // Reset current state
    await resetDeck(deckId);
  } catch (error) {
    console.error('Failed to archive result:', error);
    throw error;
  }
}

export async function getArchivedResult(deckId: string): Promise<ArchivedResult | null> {
  try {
    const raw = await AsyncStorage.getItem(ARCHIVED_KEY(deckId));
    if (!raw) return null;
    return JSON.parse(raw) as ArchivedResult;
  } catch (error) {
    console.error('Failed to get archived result:', error);
    return null;
  }
}

export async function markDeckStarted(deckId: string): Promise<void> {
  try {
    let state = await loadDeckState(deckId);
    if (!state) {
      state = await initDeckState(deckId);
    }
    if (!state.startedAt) {
      state.startedAt = Date.now();
      await AsyncStorage.setItem(DECK_STATE_KEY(deckId), JSON.stringify(state));
    }
  } catch (error) {
    console.error('Failed to mark deck started:', error);
    throw error;
  }
}

export async function markDeckCompleted(deckId: string): Promise<void> {
  try {
    const state = await loadDeckState(deckId);
    if (!state) return;
    state.completedAt = Date.now();
    await AsyncStorage.setItem(DECK_STATE_KEY(deckId), JSON.stringify(state));
  } catch (error) {
    console.error('Failed to mark deck completed:', error);
    throw error;
  }
}
