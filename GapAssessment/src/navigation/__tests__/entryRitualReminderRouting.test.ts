import { routeEntryRitualReminderResponse } from '../entryRitualReminderRouting';

function makeResponse(data: Record<string, unknown>, identifier: string = 'response-id') {
  return {
    notification: {
      request: {
        identifier,
        content: {
          data,
        },
      },
    },
  } as never;
}

describe('entryRitualReminderRouting', () => {
  it('routes live reminder responses back into Entry Ritual', () => {
    const openEntryRitual = jest.fn();

    const didRoute = routeEntryRitualReminderResponse({
      response: makeResponse({
        kind: 'entry-ritual-focus-reminder',
        dayKey: '2026-05-31',
        deckId: 'curriculo',
        cardId: 'curriculo-1',
      }),
      openEntryRitual,
    });

    expect(didRoute).toBe(true);
    expect(openEntryRitual).toHaveBeenCalledWith({
      kind: 'entry-ritual-focus-reminder',
      dayKey: '2026-05-31',
      deckId: 'curriculo',
      cardId: 'curriculo-1',
    });
  });

  it('routes stale reminder responses back into Entry Ritual', () => {
    const openEntryRitual = jest.fn();

    const didRoute = routeEntryRitualReminderResponse({
      response: makeResponse({
        kind: 'entry-ritual-focus-reminder',
        dayKey: '2026-05-30',
        deckId: 'curriculo',
        cardId: 'curriculo-1',
      }),
      openEntryRitual,
    });

    expect(didRoute).toBe(true);
    expect(openEntryRitual).toHaveBeenCalledWith({
      kind: 'entry-ritual-focus-reminder',
      dayKey: '2026-05-30',
      deckId: 'curriculo',
      cardId: 'curriculo-1',
    });
  });

  it('ignores non-reminder notification responses', () => {
    const openEntryRitual = jest.fn();

    const didRoute = routeEntryRitualReminderResponse({
      response: makeResponse({ kind: 'other-kind' }),
      openEntryRitual,
    });

    expect(didRoute).toBe(false);
    expect(openEntryRitual).not.toHaveBeenCalled();
  });
});
