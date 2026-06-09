import AsyncStorage from '@react-native-async-storage/async-storage';

const FOCUS_LENS_STATE_KEY = 'focus_lens_state';
const LEGACY_ENTRY_RITUAL_STATE_KEY = 'entry_ritual_state';

export type FocusLensItem = {
  deckId: string;
  deckTitle: string;
  cardId: string;
  tituloAcao: string;
  dica: string;
  passos: string[];
};

export type FocusLensRememberedFocus = {
  deckId: string;
  cardId: string;
  dayKey: string;
};

export type FocusLensDailyLock = {
  dayKey: string;
  item: FocusLensItem;
};

export type FocusLensReminderLock = {
  dayKey: string;
  deckId: string;
  cardId: string;
};

export type FocusLensReminder = {
  notificationId: string;
  scheduledFor: number;
  lock: FocusLensReminderLock;
};

export type FocusLensStoredState = {
  unlockedAt: number | null;
  rememberedLastStarted: FocusLensRememberedFocus | null;
  dailyFocusLock: FocusLensDailyLock | null;
  focusReminder: FocusLensReminder | null;
};

export function createFocusLensStoredState(): FocusLensStoredState {
  return {
    unlockedAt: null,
    rememberedLastStarted: null,
    dailyFocusLock: null,
    focusReminder: null,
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

function sanitizeFocusLensItem(value: unknown): FocusLensItem | null {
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

function sanitizeReminderLock(value: unknown): FocusLensReminderLock | null {
  if (!isObject(value)) {
    return null;
  }

  const dayKey = readString(value.dayKey);
  const deckId = readString(value.deckId);
  const cardId = readString(value.cardId);

  if (!dayKey || !deckId || !cardId) {
    return null;
  }

  return {
    dayKey,
    deckId,
    cardId,
  };
}

function sanitizeStoredState(value: unknown): FocusLensStoredState {
  if (!isObject(value)) {
    return createFocusLensStoredState();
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
        item: sanitizeFocusLensItem(value.dailyFocusLock.item),
      }
    : null;
  const focusReminder = isObject(value.focusReminder)
    ? {
        notificationId: readString(value.focusReminder.notificationId),
        scheduledFor: readNumber(value.focusReminder.scheduledFor),
        lock: sanitizeReminderLock(value.focusReminder.lock),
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
    focusReminder:
      focusReminder?.notificationId &&
      focusReminder.scheduledFor !== null &&
      focusReminder.lock
        ? {
            notificationId: focusReminder.notificationId,
            scheduledFor: focusReminder.scheduledFor,
            lock: focusReminder.lock,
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

async function migrateLegacyState(raw: string): Promise<FocusLensStoredState> {
  const parsed = sanitizeStoredState(JSON.parse(raw));
  await AsyncStorage.setItem(FOCUS_LENS_STATE_KEY, JSON.stringify(parsed));
  await AsyncStorage.removeItem(LEGACY_ENTRY_RITUAL_STATE_KEY);
  return parsed;
}

export async function loadFocusLensStoredState(): Promise<FocusLensStoredState> {
  try {
    const raw = await AsyncStorage.getItem(FOCUS_LENS_STATE_KEY);

    if (raw) {
      return sanitizeStoredState(JSON.parse(raw));
    }

    const legacyRaw = await AsyncStorage.getItem(LEGACY_ENTRY_RITUAL_STATE_KEY);

    if (!legacyRaw) {
      return createFocusLensStoredState();
    }

    return migrateLegacyState(legacyRaw);
  } catch (error) {
    console.error('Failed to load focus lens state:', error);
    return createFocusLensStoredState();
  }
}

export async function saveFocusLensStoredState(state: FocusLensStoredState): Promise<void> {
  await AsyncStorage.setItem(FOCUS_LENS_STATE_KEY, JSON.stringify(state));
}

export async function resetFocusLensStoredState(): Promise<void> {
  await AsyncStorage.multiRemove([FOCUS_LENS_STATE_KEY, LEGACY_ENTRY_RITUAL_STATE_KEY]);
}
