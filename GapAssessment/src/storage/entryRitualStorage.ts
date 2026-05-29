import AsyncStorage from '@react-native-async-storage/async-storage';

const ENTRY_RITUAL_STATE_KEY = 'entry_ritual_state';

export type EntryRitualFocusItem = {
  deckId: string;
  deckTitle: string;
  cardId: string;
  tituloAcao: string;
  dica: string;
  passos: string[];
};

export type EntryRitualRememberedFocus = {
  deckId: string;
  cardId: string;
  dayKey: string;
};

export type EntryRitualDailyFocusLock = {
  dayKey: string;
  item: EntryRitualFocusItem;
};

export type EntryRitualStoredState = {
  unlockedAt: number | null;
  rememberedLastStarted: EntryRitualRememberedFocus | null;
  dailyFocusLock: EntryRitualDailyFocusLock | null;
};

export function createEntryRitualStoredState(): EntryRitualStoredState {
  return {
    unlockedAt: null,
    rememberedLastStarted: null,
    dailyFocusLock: null,
  };
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function readString(value: unknown): string | null {
  return typeof value === 'string' ? value : null;
}

function readNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function readStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter((item): item is string => typeof item === 'string');
}

function sanitizeFocusItem(value: unknown): EntryRitualFocusItem | null {
  if (!isObject(value)) {
    return null;
  }

  const deckId = readString(value.deckId);
  const deckTitle = readString(value.deckTitle);
  const cardId = readString(value.cardId);
  const affirmacao = readString(value.affirmacao);
  const tituloAcao = readString(value.tituloAcao) ?? affirmacao;
  const dica = readString(value.dica);

  if (!deckId || !deckTitle || !cardId || !tituloAcao || !dica) {
    return null;
  }

  return {
    deckId,
    deckTitle,
    cardId,
    tituloAcao,
    dica,
    passos: readStringArray(value.passos),
  };
}

function sanitizeStoredState(value: unknown): EntryRitualStoredState {
  if (!isObject(value)) {
    return createEntryRitualStoredState();
  }

  const rememberedLastStarted = isObject(value.rememberedLastStarted)
    ? {
        deckId: readString(value.rememberedLastStarted.deckId),
        cardId: readString(value.rememberedLastStarted.cardId),
        dayKey: readString(value.rememberedLastStarted.dayKey),
      }
    : null;
  const dailyFocusLock = isObject(value.dailyFocusLock)
    ? {
        dayKey: readString(value.dailyFocusLock.dayKey),
        item: sanitizeFocusItem(value.dailyFocusLock.item),
      }
    : null;

  return {
    unlockedAt: readNumber(value.unlockedAt),
    rememberedLastStarted:
      rememberedLastStarted?.deckId && rememberedLastStarted.cardId && rememberedLastStarted.dayKey
        ? {
            deckId: rememberedLastStarted.deckId,
            cardId: rememberedLastStarted.cardId,
            dayKey: rememberedLastStarted.dayKey,
          }
        : null,
    dailyFocusLock:
      dailyFocusLock?.dayKey && dailyFocusLock.item
        ? {
            dayKey: dailyFocusLock.dayKey,
            item: dailyFocusLock.item,
          }
        : null,
  };
}

export function getLocalDayKey(timestamp: number): string {
  const nextDate = new Date(timestamp);
  return [
    String(nextDate.getFullYear()),
    String(nextDate.getMonth() + 1).padStart(2, '0'),
    String(nextDate.getDate()).padStart(2, '0'),
  ].join('-');
}

export async function loadEntryRitualStoredState(): Promise<EntryRitualStoredState> {
  try {
    const raw = await AsyncStorage.getItem(ENTRY_RITUAL_STATE_KEY);

    if (!raw) {
      return createEntryRitualStoredState();
    }

    return sanitizeStoredState(JSON.parse(raw));
  } catch (error) {
    console.error('Failed to load entry ritual state:', error);
    return createEntryRitualStoredState();
  }
}

export async function saveEntryRitualStoredState(state: EntryRitualStoredState): Promise<void> {
  await AsyncStorage.setItem(ENTRY_RITUAL_STATE_KEY, JSON.stringify(state));
}

export async function resetEntryRitualStoredState(): Promise<void> {
  await AsyncStorage.removeItem(ENTRY_RITUAL_STATE_KEY);
}