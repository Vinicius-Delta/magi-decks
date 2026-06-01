import AsyncStorage from '@react-native-async-storage/async-storage';
import type { DeckState, CardAnswer, CardResponse, ArchivedResult } from '../types';

const DECK_STATE_KEY = (deckId: string) => `deck_state_${deckId}`;
const ARCHIVED_KEY = (deckId: string) => `archived_${deckId}`;

export type DeleteDeckResponseResult = {
  deletedAnswer: CardAnswer | null;
  state: DeckState;
};

export function getDeckStorageKeys(deckId: string): string[] {
  return [DECK_STATE_KEY(deckId), ARCHIVED_KEY(deckId)];
}

export async function clearDeckStorage(deckId: string): Promise<void> {
  try {
    await AsyncStorage.multiRemove(getDeckStorageKeys(deckId));
  } catch (error) {
    console.error('Failed to clear deck storage:', error);
    throw error;
  }
}

function createDeckState(deckId: string): DeckState {
  return {
    deckId,
    answers: {},
    startedAt: null,
    completedAt: null,
    archivedAt: null,
  };
}

async function persistDeckState(state: DeckState): Promise<DeckState> {
  await AsyncStorage.setItem(DECK_STATE_KEY(state.deckId), JSON.stringify(state));
  return state;
}

async function updateDeckState(
  deckId: string,
  updater: (state: DeckState) => void,
  options: { createIfMissing?: boolean } = {}
): Promise<DeckState> {
  const existingState = await loadDeckState(deckId);
  const state = existingState ?? (options.createIfMissing ? createDeckState(deckId) : null);

  if (!state) {
    throw new Error(`Deck state not found for ${deckId}`);
  }

  updater(state);
  return persistDeckState(state);
}

export async function saveResponse(
  deckId: string,
  cardId: string,
  response: CardResponse
): Promise<void> {
  await saveResponseAndReturnState(deckId, cardId, response);
}

export async function saveResponseAndReturnState(
  deckId: string,
  cardId: string,
  response: CardResponse
): Promise<DeckState> {
  try {
    return await updateDeckState(deckId, (state) => {
      state.answers[cardId] = {
        cardId,
        response,
        timestamp: Date.now(),
      };
    });
  } catch (error) {
    console.error('Failed to save response:', error);
    throw error;
  }
}

export async function deleteResponse(deckId: string, cardId: string): Promise<void> {
  await deleteResponseAndReturnState(deckId, cardId);
}

export async function deleteResponseAndReturnState(
  deckId: string,
  cardId: string
): Promise<DeleteDeckResponseResult> {
  try {
    let deletedAnswer: CardAnswer | null = null;
    const state = await updateDeckState(deckId, (nextState) => {
      deletedAnswer = nextState.answers[cardId] ?? null;
      delete nextState.answers[cardId];
    });
    return { deletedAnswer, state };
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

export async function loadDeckStates(deckIds: string[]): Promise<Record<string, DeckState>> {
  try {
    if (deckIds.length === 0) {
      return {};
    }

    const entries = await AsyncStorage.multiGet(deckIds.map((deckId) => DECK_STATE_KEY(deckId)));
    const states: Record<string, DeckState> = {};

    for (const [, raw] of entries) {
      if (!raw) {
        continue;
      }

      const state = JSON.parse(raw) as DeckState;
      states[state.deckId] = state;
    }

    return states;
  } catch (error) {
    console.error('Failed to load deck states:', error);
    return {};
  }
}

export async function initDeckState(deckId: string): Promise<DeckState> {
  return persistDeckState(createDeckState(deckId));
}

export async function resetDeck(deckId: string): Promise<DeckState> {
  return persistDeckState(createDeckState(deckId));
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
    await updateDeckState(
      deckId,
      (state) => {
        if (!state.startedAt) {
          state.startedAt = Date.now();
        }
      },
      { createIfMissing: true }
    );
  } catch (error) {
    console.error('Failed to mark deck started:', error);
    throw error;
  }
}

export async function markDeckCompleted(deckId: string): Promise<void> {
  try {
    await updateDeckState(deckId, (state) => {
      state.completedAt = Date.now();
    });
  } catch (error) {
    console.error('Failed to mark deck completed:', error);
    throw error;
  }
}
