import { getDecks } from '../data/decks';
import type { Locale } from '../i18n/types';
import { loadDeckStates } from '../storage/deckStorage';
import {
  getLocalDayKey,
  loadEntryRitualStoredState,
  saveEntryRitualStoredState,
  type EntryRitualDailyFocusLock,
  type EntryRitualFocusReminder,
  type EntryRitualFocusReminderLock,
  type EntryRitualFocusItem,
  type EntryRitualStoredState,
} from '../storage/entryRitualStorage';
import { saveResponse } from '../storage/deckStorage';
import type { Deck, DeckState } from '../types';
import {
  cancelFocusReminder,
  lockMatchesReminder,
  scheduleEntryRitualFocusReminder,
} from '../notifications/entryRitualReminder';

export const ENTRY_RITUAL_UNLOCK_THRESHOLD = 1;

export type EntryRitualSnapshot = {
  status: 'locked' | 'pre-reveal' | 'focus' | 'completion' | 'no-focus';
  hasUnlocked: boolean;
  eligibleCount: number;
  selectedItem: EntryRitualFocusItem | null;
  activeReminder: { scheduledFor: number } | null;
};

export type EntryRitualRenderableStatus = EntryRitualSnapshot['status'] | 'loading' | 'error';

export type EntryRitualScheduleReminderResult =
  | {
      status: 'scheduled';
      localTimeLabel: string;
      replacedExisting: boolean;
    }
  | { status: 'denied' }
  | { status: 'unsupported' }
  | { status: 'no-time-left' };

type EntryRitualResolution = {
  snapshot: EntryRitualSnapshot;
  storedState: EntryRitualStoredState;
};

function hasDeckSavedAnswers(state: DeckState | undefined): boolean {
  if (!state) {
    return false;
  }

  return Object.keys(state.answers).length > 0;
}

function hasCompletedVisibleDeck(decks: Deck[], deckStates: Record<string, DeckState>): boolean {
  return decks.some((deck) => {
    const state = deckStates[deck.id];
    return state?.completedAt != null;
  });
}

function toFocusItem(deck: Deck, cardIndex: number): EntryRitualFocusItem {
  const card = deck.cards[cardIndex];

  return {
    deckId: deck.id,
    deckTitle: deck.title,
    cardId: card.id,
    tituloAcao: card.tituloAcao,
    dica: card.dica,
    passos: card.passos,
  };
}

function focusMatches(item: EntryRitualFocusItem, focus: { deckId: string; cardId: string } | null): boolean {
  if (!focus) {
    return false;
  }

  return item.deckId === focus.deckId && item.cardId === focus.cardId;
}

function refreshFocusItem(decks: Deck[], item: EntryRitualFocusItem): EntryRitualFocusItem | null {
  const deck = decks.find((candidateDeck) => candidateDeck.id === item.deckId);

  if (!deck) {
    return null;
  }

  const cardIndex = deck.cards.findIndex((card) => card.id === item.cardId);

  if (cardIndex < 0) {
    return null;
  }

  return toFocusItem(deck, cardIndex);
}

function toReminderLock(lock: EntryRitualDailyFocusLock): EntryRitualFocusReminderLock {
  return {
    dayKey: lock.dayKey,
    deckId: lock.item.deckId,
    cardId: lock.item.cardId,
  };
}

function getActiveReminderForLock({
  reminder,
  lock,
  now,
}: {
  reminder: EntryRitualFocusReminder | null;
  lock: EntryRitualDailyFocusLock;
  now: number;
}): { scheduledFor: number } | null {
  if (!reminder || reminder.scheduledFor <= now || !lockMatchesReminder(toReminderLock(lock), reminder)) {
    return null;
  }

  return {
    scheduledFor: reminder.scheduledFor,
  };
}

async function cancelRemovedReminder({
  previousState,
  nextState,
}: {
  previousState: EntryRitualStoredState;
  nextState: EntryRitualStoredState;
}): Promise<void> {
  const previousReminder = previousState.focusReminder;
  const nextReminder = nextState.focusReminder;

  if (!previousReminder) {
    return;
  }

  if (previousReminder.notificationId === nextReminder?.notificationId) {
    return;
  }

  await cancelFocusReminder(previousReminder);
}

export function buildEntryRitualEligibleItems(
  decks: Deck[],
  deckStates: Record<string, DeckState>
): { hasSavedAnswers: boolean; items: EntryRitualFocusItem[] } {
  const items: EntryRitualFocusItem[] = [];
  let hasSavedAnswers = false;

  for (const deck of decks) {
    const state = deckStates[deck.id];

    if (!hasSavedAnswers && hasDeckSavedAnswers(state)) {
      hasSavedAnswers = true;
    }

    if (!state) {
      continue;
    }

    for (let cardIndex = 0; cardIndex < deck.cards.length; cardIndex += 1) {
      const card = deck.cards[cardIndex];
      const answer = state.answers[card.id];

      if (answer?.response !== 'preciso-melhorar') {
        continue;
      }

      items.push(toFocusItem(deck, cardIndex));
    }
  }

  return { hasSavedAnswers, items };
}

export function selectNextFocus(
  eligibleItems: EntryRitualFocusItem[],
  rememberedLastStarted: { deckId: string; cardId: string } | null
): EntryRitualFocusItem | null {
  if (eligibleItems.length === 0) {
    return null;
  }

  const firstEligible = eligibleItems[0];

  if (!focusMatches(firstEligible, rememberedLastStarted)) {
    return firstEligible;
  }

  return eligibleItems.find((item) => !focusMatches(item, rememberedLastStarted)) ?? firstEligible;
}

export function resolveEntryRitualSnapshot({
  decks,
  deckStates,
  storedState,
  now,
}: {
  decks: Deck[];
  deckStates: Record<string, DeckState>;
  storedState: EntryRitualStoredState;
  now: number;
}): EntryRitualResolution {
  const currentDayKey = getLocalDayKey(now);
  const nextStoredState: EntryRitualStoredState = {
    unlockedAt: storedState.unlockedAt,
    rememberedLastStarted:
      storedState.rememberedLastStarted?.dayKey === currentDayKey ? storedState.rememberedLastStarted : null,
    dailyFocusLock: storedState.dailyFocusLock?.dayKey === currentDayKey ? storedState.dailyFocusLock : null,
    focusReminder: storedState.focusReminder?.lock.dayKey === currentDayKey ? storedState.focusReminder : null,
  };

  if (nextStoredState.focusReminder && nextStoredState.focusReminder.scheduledFor <= now) {
    nextStoredState.focusReminder = null;
  }

  const { items } = buildEntryRitualEligibleItems(decks, deckStates);
  const hasCompletedDeck = hasCompletedVisibleDeck(decks, deckStates);

  if (!nextStoredState.unlockedAt && hasCompletedDeck && items.length >= ENTRY_RITUAL_UNLOCK_THRESHOLD) {
    nextStoredState.unlockedAt = now;
  }

  const hasUnlocked = nextStoredState.unlockedAt !== null;
  const activeLock = nextStoredState.dailyFocusLock;

  if (!activeLock) {
    nextStoredState.focusReminder = null;
  }

  if (activeLock) {
    if (nextStoredState.focusReminder && !lockMatchesReminder(toReminderLock(activeLock), nextStoredState.focusReminder)) {
      nextStoredState.focusReminder = null;
    }

    const lockedDeckState = deckStates[activeLock.item.deckId];
    const lockedAnswer = lockedDeckState?.answers[activeLock.item.cardId];

    if (lockedAnswer?.response !== 'preciso-melhorar') {
      nextStoredState.dailyFocusLock = null;
      nextStoredState.focusReminder = null;
      return {
        snapshot: {
          status: 'completion',
          hasUnlocked,
          eligibleCount: items.length,
          selectedItem: activeLock.item,
          activeReminder: null,
        },
        storedState: nextStoredState,
      };
    }

    const refreshedFocusItem = refreshFocusItem(decks, activeLock.item);

    if (refreshedFocusItem) {
      return {
        snapshot: {
          status: 'focus',
          hasUnlocked,
          eligibleCount: items.length,
          selectedItem: refreshedFocusItem,
          activeReminder: getActiveReminderForLock({
            reminder: nextStoredState.focusReminder,
            lock: activeLock,
            now,
          }),
        },
        storedState: nextStoredState,
      };
    }

    const sourceDeckStillVisible = decks.some((deck) => deck.id === activeLock.item.deckId);

    if (!sourceDeckStillVisible) {
      return {
        snapshot: {
          status: 'focus',
          hasUnlocked,
          eligibleCount: items.length,
          selectedItem: activeLock.item,
          activeReminder: getActiveReminderForLock({
            reminder: nextStoredState.focusReminder,
            lock: activeLock,
            now,
          }),
        },
        storedState: nextStoredState,
      };
    }

    nextStoredState.dailyFocusLock = null;
    nextStoredState.focusReminder = null;
  }

  if (!hasUnlocked) {
    return {
      snapshot: {
        status: 'locked',
        hasUnlocked: false,
        eligibleCount: items.length,
        selectedItem: null,
        activeReminder: null,
      },
      storedState: nextStoredState,
    };
  }

  const nextFocus = selectNextFocus(items, nextStoredState.rememberedLastStarted);

  if (!nextFocus) {
    return {
      snapshot: {
        status: 'no-focus',
        hasUnlocked: true,
        eligibleCount: 0,
        selectedItem: null,
        activeReminder: null,
      },
      storedState: nextStoredState,
    };
  }

  return {
    snapshot: {
      status: 'pre-reveal',
      hasUnlocked: true,
      eligibleCount: items.length,
      selectedItem: null,
      activeReminder: null,
    },
    storedState: nextStoredState,
  };
}

export function resolveEntryRitualReveal({
  decks,
  deckStates,
  storedState,
  now,
}: {
  decks: Deck[];
  deckStates: Record<string, DeckState>;
  storedState: EntryRitualStoredState;
  now: number;
}): EntryRitualResolution {
  const baseResolution = resolveEntryRitualSnapshot({
    decks,
    deckStates,
    storedState,
    now,
  });

  if (baseResolution.snapshot.status !== 'pre-reveal') {
    return baseResolution;
  }

  const currentDayKey = getLocalDayKey(now);
  const { items } = buildEntryRitualEligibleItems(decks, deckStates);
  const nextFocus = selectNextFocus(items, baseResolution.storedState.rememberedLastStarted);

  if (!nextFocus) {
    return {
      snapshot: {
        status: 'no-focus',
        hasUnlocked: true,
        eligibleCount: 0,
        selectedItem: null,
        activeReminder: null,
      },
      storedState: baseResolution.storedState,
    };
  }

  return {
    snapshot: {
      status: 'focus',
      hasUnlocked: true,
      eligibleCount: items.length,
      selectedItem: nextFocus,
      activeReminder: null,
    },
    storedState: {
      ...baseResolution.storedState,
      rememberedLastStarted: {
        deckId: nextFocus.deckId,
        cardId: nextFocus.cardId,
        dayKey: currentDayKey,
      },
      dailyFocusLock: {
        dayKey: currentDayKey,
        item: nextFocus,
      },
      focusReminder: null,
    },
  };
}

export async function loadEntryRitualSnapshot(locale: Locale, now: number = Date.now()): Promise<EntryRitualSnapshot> {
  const storedState = await loadEntryRitualStoredState();
  const decks = getDecks(locale);
  const deckIds = decks.map((deck) => deck.id);

  if (storedState.dailyFocusLock && !deckIds.includes(storedState.dailyFocusLock.item.deckId)) {
    deckIds.push(storedState.dailyFocusLock.item.deckId);
  }

  const deckStates = await loadDeckStates(deckIds);
  const resolution = resolveEntryRitualSnapshot({ decks, deckStates, storedState, now });

  if (JSON.stringify(resolution.storedState) !== JSON.stringify(storedState)) {
    await cancelRemovedReminder({
      previousState: storedState,
      nextState: resolution.storedState,
    });
    await saveEntryRitualStoredState(resolution.storedState);
  }

  return resolution.snapshot;
}

export async function revealEntryRitualFocus(locale: Locale, now: number = Date.now()): Promise<EntryRitualSnapshot> {
  const storedState = await loadEntryRitualStoredState();
  const decks = getDecks(locale);
  const deckStates = await loadDeckStates(decks.map((deck) => deck.id));
  const resolution = resolveEntryRitualReveal({ decks, deckStates, storedState, now });

  if (JSON.stringify(resolution.storedState) !== JSON.stringify(storedState)) {
    await cancelRemovedReminder({
      previousState: storedState,
      nextState: resolution.storedState,
    });
    await saveEntryRitualStoredState(resolution.storedState);
  }

  return resolution.snapshot;
}

export async function completeEntryRitualFocus(
  item: EntryRitualFocusItem,
  locale: Locale,
  now: number = Date.now()
): Promise<EntryRitualSnapshot> {
  await saveResponse(item.deckId, item.cardId, 'ja-fiz');
  return loadEntryRitualSnapshot(locale, now);
}

export async function scheduleEntryRitualReminder(
  locale: Locale,
  now: number = Date.now()
): Promise<EntryRitualScheduleReminderResult> {
  const storedState = await loadEntryRitualStoredState();
  const currentDayKey = getLocalDayKey(now);
  const activeLock = storedState.dailyFocusLock?.dayKey === currentDayKey ? storedState.dailyFocusLock : null;

  if (!activeLock) {
    return { status: 'no-time-left' };
  }

  const activeReminder =
    storedState.focusReminder?.lock.dayKey === currentDayKey ? storedState.focusReminder : null;
  const lock = toReminderLock(activeLock);
  const schedulingResult = await scheduleEntryRitualFocusReminder({
    lock,
    locale,
    now,
    existingReminder: activeReminder,
  });

  if (schedulingResult.status !== 'scheduled') {
    return schedulingResult;
  }

  await saveEntryRitualStoredState({
    ...storedState,
    focusReminder: schedulingResult.reminder,
  });

  return {
    status: 'scheduled',
    localTimeLabel: schedulingResult.localTimeLabel,
    replacedExisting: schedulingResult.replacedExisting,
  };
}
