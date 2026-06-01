import type { Deck, DeckState } from '../../types';
import {
  ENTRY_RITUAL_UNLOCK_THRESHOLD,
  buildEntryRitualEligibleItems,
  resolveEntryRitualReveal,
  resolveEntryRitualSnapshot,
  selectNextFocus,
} from '../entryRitualData';
import { createEntryRitualStoredState, getLocalDayKey } from '../../storage/entryRitualStorage';

describe('entryRitualData', () => {
  const baseDecks: Deck[] = [
    {
      id: 'deck-b',
      title: 'Deck B',
      cards: [
        { id: 'b-1', affirmacao: 'B1', tituloAcao: 'Do B1', dica: 'hint b1', passos: ['b1'] },
        { id: 'b-2', affirmacao: 'B2', tituloAcao: 'Do B2', dica: 'hint b2', passos: ['b2'] },
      ],
    },
    {
      id: 'deck-a',
      title: 'Deck A',
      cards: [
        { id: 'a-1', affirmacao: 'A1', tituloAcao: 'Do A1', dica: 'hint a1', passos: ['a1'] },
        { id: 'a-2', affirmacao: 'A2', tituloAcao: 'Do A2', dica: 'hint a2', passos: ['a2'] },
      ],
    },
  ];

  it('builds eligible items from visible flagged cards in deck and card order', () => {
    const deckStates: Record<string, DeckState> = {
      'deck-a': {
        deckId: 'deck-a',
        answers: {
          'a-2': { cardId: 'a-2', response: 'preciso-melhorar', timestamp: 20 },
          'a-1': { cardId: 'a-1', response: 'preciso-melhorar', timestamp: 10 },
        },
        startedAt: 1,
        completedAt: null,
        archivedAt: null,
      },
      'deck-b': {
        deckId: 'deck-b',
        answers: {
          'b-2': { cardId: 'b-2', response: 'preciso-melhorar', timestamp: 40 },
        },
        startedAt: 1,
        completedAt: null,
        archivedAt: null,
      },
      hidden: {
        deckId: 'hidden',
        answers: {
          'hidden-1': { cardId: 'hidden-1', response: 'preciso-melhorar', timestamp: 1 },
        },
        startedAt: 1,
        completedAt: null,
        archivedAt: null,
      },
    };

    expect(buildEntryRitualEligibleItems(baseDecks, deckStates).items.map((item) => item.cardId)).toEqual([
      'b-2',
      'a-1',
      'a-2',
    ]);
  });

  it('uses the repetition guard only when another eligible card exists', () => {
    const items = [
      {
        deckId: 'deck-b',
        deckTitle: 'Deck B',
        cardId: 'b-2',
        tituloAcao: 'Do B2',
        dica: 'hint b2',
        passos: ['b2'],
      },
      {
        deckId: 'deck-a',
        deckTitle: 'Deck A',
        cardId: 'a-1',
        tituloAcao: 'Do A1',
        dica: 'hint a1',
        passos: ['a1'],
      },
    ];

    expect(selectNextFocus(items, { deckId: 'deck-b', cardId: 'b-2' })?.cardId).toBe('a-1');
    expect(selectNextFocus([items[0]], { deckId: 'deck-b', cardId: 'b-2' })?.cardId).toBe('b-2');
  });

  it('keeps the ritual locked before the first unlock threshold', () => {
    const result = resolveEntryRitualSnapshot({
      decks: baseDecks,
      deckStates: {
        'deck-b': {
          deckId: 'deck-b',
          answers: {
            'b-2': { cardId: 'b-2', response: 'preciso-melhorar', timestamp: 1 },
          },
          startedAt: 1,
          completedAt: 1,
          archivedAt: null,
        },
      },
      storedState: createEntryRitualStoredState(),
      now: 1,
    });

    expect(ENTRY_RITUAL_UNLOCK_THRESHOLD).toBe(1);
    expect(result.snapshot.status).toBe('pre-reveal');
    expect(result.snapshot.hasUnlocked).toBe(true);
  });

  it('keeps the ritual locked when no finished deck exists yet', () => {
    const result = resolveEntryRitualSnapshot({
      decks: baseDecks,
      deckStates: {
        'deck-b': {
          deckId: 'deck-b',
          answers: {
            'b-2': { cardId: 'b-2', response: 'preciso-melhorar', timestamp: 1 },
          },
          startedAt: 1,
          completedAt: null,
          archivedAt: null,
        },
      },
      storedState: createEntryRitualStoredState(),
      now: 1,
    });

    expect(result.snapshot.status).toBe('locked');
    expect(result.snapshot.hasUnlocked).toBe(false);
  });

  it('unlocks into the pre-reveal ritual state when one finished deck and one flagged card exist', () => {
    const result = resolveEntryRitualSnapshot({
      decks: baseDecks,
      deckStates: {
        'deck-b': {
          deckId: 'deck-b',
          answers: {
            'b-1': { cardId: 'b-1', response: 'preciso-melhorar', timestamp: 1 },
          },
          startedAt: 1,
          completedAt: 50,
          archivedAt: null,
        },
      },
      storedState: createEntryRitualStoredState(),
      now: 100,
    });

    expect(result.snapshot.status).toBe('pre-reveal');
    expect(result.snapshot.selectedItem).toBeNull();
    expect(result.storedState.dailyFocusLock).toBeNull();
    expect(result.storedState.unlockedAt).toBe(100);
  });

  it('computes and locks the next focus only when the ritual is revealed', () => {
    const result = resolveEntryRitualReveal({
      decks: baseDecks,
      deckStates: {
        'deck-b': {
          deckId: 'deck-b',
          answers: {
            'b-1': { cardId: 'b-1', response: 'preciso-melhorar', timestamp: 1 },
            'b-2': { cardId: 'b-2', response: 'preciso-melhorar', timestamp: 2 },
          },
          startedAt: 1,
          completedAt: 50,
          archivedAt: null,
        },
        'deck-a': {
          deckId: 'deck-a',
          answers: {
            'a-1': { cardId: 'a-1', response: 'preciso-melhorar', timestamp: 3 },
          },
          startedAt: 1,
          completedAt: null,
          archivedAt: null,
        },
      },
      storedState: createEntryRitualStoredState(),
      now: 100,
    });

    expect(result.snapshot.status).toBe('focus');
    expect(result.snapshot.selectedItem?.cardId).toBe('b-1');
    expect(result.storedState.dailyFocusLock?.item.cardId).toBe('b-1');
    expect(result.storedState.rememberedLastStarted).toEqual({
      deckId: 'deck-b',
      cardId: 'b-1',
      dayKey: getLocalDayKey(100),
    });
  });

  it('resets the remembered last-started focus after the next local day boundary', () => {
    const now = new Date('2026-05-28T12:00:00.000Z').getTime();
    const previousDayKey = getLocalDayKey(new Date('2026-05-27T12:00:00.000Z').getTime());

    const result = resolveEntryRitualSnapshot({
      decks: baseDecks,
      deckStates: {
        'deck-b': {
          deckId: 'deck-b',
          answers: {
            'b-1': { cardId: 'b-1', response: 'preciso-melhorar', timestamp: 1 },
          },
          startedAt: 1,
          completedAt: 1,
          archivedAt: null,
        },
        'deck-a': {
          deckId: 'deck-a',
          answers: {
            'a-1': { cardId: 'a-1', response: 'preciso-melhorar', timestamp: 2 },
          },
          startedAt: 1,
          completedAt: null,
          archivedAt: null,
        },
      },
      storedState: {
        unlockedAt: 1,
        rememberedLastStarted: {
          deckId: 'deck-b',
          cardId: 'b-1',
          dayKey: previousDayKey,
        },
        dailyFocusLock: null,
        focusReminder: null,
      },
      now,
    });

    expect(result.snapshot.status).toBe('pre-reveal');
    expect(result.snapshot.selectedItem).toBeNull();
    expect(result.storedState.rememberedLastStarted).toBeNull();
  });

  it('keeps the same-day lock active when the source deck is no longer visible', () => {
    const dayKey = getLocalDayKey(Date.now());
    const lockItem = {
      deckId: 'hidden',
      deckTitle: 'Hidden Deck',
      cardId: 'hidden-1',
      tituloAcao: 'Do hidden card',
      dica: 'hint',
      passos: ['step'],
    };

    const result = resolveEntryRitualSnapshot({
      decks: baseDecks,
      deckStates: {
        hidden: {
          deckId: 'hidden',
          answers: {
            'hidden-1': { cardId: 'hidden-1', response: 'preciso-melhorar', timestamp: 1 },
          },
          startedAt: 1,
          completedAt: null,
          archivedAt: null,
        },
      },
      storedState: {
        unlockedAt: 1,
        rememberedLastStarted: null,
        dailyFocusLock: { dayKey, item: lockItem },
        focusReminder: null,
      },
      now: Date.now(),
    });

    expect(result.snapshot.status).toBe('focus');
    expect(result.snapshot.selectedItem).toEqual(lockItem);
  });

  it('exposes active reminder metadata for the current locked focus', () => {
    const now = Date.now();
    const dayKey = getLocalDayKey(now);

    const result = resolveEntryRitualSnapshot({
      decks: baseDecks,
      deckStates: {
        'deck-b': {
          deckId: 'deck-b',
          answers: {
            'b-1': { cardId: 'b-1', response: 'preciso-melhorar', timestamp: 1 },
          },
          startedAt: 1,
          completedAt: null,
          archivedAt: null,
        },
      },
      storedState: {
        unlockedAt: 1,
        rememberedLastStarted: null,
        dailyFocusLock: {
          dayKey,
          item: {
            deckId: 'deck-b',
            deckTitle: 'Deck B',
            cardId: 'b-1',
            tituloAcao: 'Do B1',
            dica: 'hint b1',
            passos: ['b1'],
          },
        },
        focusReminder: {
          notificationId: 'focus-reminder-id',
          scheduledFor: now + 15 * 60 * 1000,
          lock: {
            dayKey,
            deckId: 'deck-b',
            cardId: 'b-1',
          },
        },
      },
      now,
    });

    expect(result.snapshot.status).toBe('focus');
    expect(result.snapshot.activeReminder?.scheduledFor).toBeGreaterThan(now);
  });

  it('expires the daily focus lock at the next local day boundary', () => {
    const now = new Date('2026-05-28T12:00:00.000Z').getTime();
    const previousDayKey = getLocalDayKey(new Date('2026-05-27T12:00:00.000Z').getTime());

    const result = resolveEntryRitualSnapshot({
      decks: baseDecks,
      deckStates: {},
      storedState: {
        unlockedAt: 1,
        rememberedLastStarted: null,
        dailyFocusLock: {
          dayKey: previousDayKey,
          item: {
            deckId: 'deck-b',
            deckTitle: 'Deck B',
            cardId: 'b-1',
            tituloAcao: 'Do B1',
            dica: 'hint b1',
            passos: ['b1'],
          },
        },
        focusReminder: {
          notificationId: 'expired-lock-reminder',
          scheduledFor: now + 30 * 60 * 1000,
          lock: {
            dayKey: previousDayKey,
            deckId: 'deck-b',
            cardId: 'b-1',
          },
        },
      },
      now,
    });

    expect(result.snapshot.status).toBe('no-focus');
    expect(result.storedState.dailyFocusLock).toBeNull();
    expect(result.storedState.focusReminder).toBeNull();
  });

  it('shows completion when the locked card is no longer flagged', () => {
    const dayKey = getLocalDayKey(Date.now());
    const result = resolveEntryRitualSnapshot({
      decks: baseDecks,
      deckStates: {
        'deck-b': {
          deckId: 'deck-b',
          answers: {
            'b-1': { cardId: 'b-1', response: 'ja-fiz', timestamp: 1 },
          },
          startedAt: 1,
          completedAt: null,
          archivedAt: null,
        },
      },
      storedState: {
        unlockedAt: 1,
        rememberedLastStarted: null,
        dailyFocusLock: {
          dayKey,
          item: {
            deckId: 'deck-b',
            deckTitle: 'Deck B',
            cardId: 'b-1',
            tituloAcao: 'Do B1',
            dica: 'hint b1',
            passos: ['b1'],
          },
        },
        focusReminder: {
          notificationId: 'completed-lock-reminder',
          scheduledFor: Date.now() + 30 * 60 * 1000,
          lock: {
            dayKey,
            deckId: 'deck-b',
            cardId: 'b-1',
          },
        },
      },
      now: Date.now(),
    });

    expect(result.snapshot.status).toBe('completion');
    expect(result.storedState.dailyFocusLock).toBeNull();
    expect(result.storedState.focusReminder).toBeNull();
  });

  it('invalidates the lock when the visible source deck no longer contains the card', () => {
    const dayKey = getLocalDayKey(Date.now());
    const result = resolveEntryRitualSnapshot({
      decks: [
        {
          id: 'deck-b',
          title: 'Deck B',
          cards: [{ id: 'b-2', affirmacao: 'B2', tituloAcao: 'Do B2', dica: 'hint b2', passos: ['b2'] }],
        },
      ],
      deckStates: {
        'deck-b': {
          deckId: 'deck-b',
          answers: {
            'b-1': { cardId: 'b-1', response: 'preciso-melhorar', timestamp: 1 },
          },
          startedAt: 1,
          completedAt: null,
          archivedAt: null,
        },
      },
      storedState: {
        unlockedAt: 1,
        rememberedLastStarted: null,
        dailyFocusLock: {
          dayKey,
          item: {
            deckId: 'deck-b',
            deckTitle: 'Deck B',
            cardId: 'b-1',
            tituloAcao: 'Do B1',
            dica: 'hint b1',
            passos: ['b1'],
          },
        },
        focusReminder: null,
      },
      now: Date.now(),
    });

    expect(result.snapshot.status).toBe('no-focus');
    expect(result.storedState.dailyFocusLock).toBeNull();
  });
});
