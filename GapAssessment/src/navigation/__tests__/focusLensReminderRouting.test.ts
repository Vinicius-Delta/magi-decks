import { routeFocusLensReminderResponse } from '../focusLensReminderRouting';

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

describe('focusLensReminderRouting', () => {
  it('routes live reminder responses back into Focus Lens', () => {
    const openFocusLens = jest.fn();

    const didRoute = routeFocusLensReminderResponse({
      response: makeResponse({
        kind: 'focus-lens-reminder',
        dayKey: '2026-05-31',
        deckId: 'curriculo',
        cardId: 'curriculo-1',
      }),
      openFocusLens,
    });

    expect(didRoute).toBe(true);
    expect(openFocusLens).toHaveBeenCalledWith({
      kind: 'focus-lens-reminder',
      dayKey: '2026-05-31',
      deckId: 'curriculo',
      cardId: 'curriculo-1',
    });
  });

  it('keeps routing legacy reminder payloads into Focus Lens', () => {
    const openFocusLens = jest.fn();

    const didRoute = routeFocusLensReminderResponse({
      response: makeResponse({
        kind: 'entry-ritual-focus-reminder',
        dayKey: '2026-05-30',
        deckId: 'curriculo',
        cardId: 'curriculo-1',
      }),
      openFocusLens,
    });

    expect(didRoute).toBe(true);
    expect(openFocusLens).toHaveBeenCalledWith({
      kind: 'entry-ritual-focus-reminder',
      dayKey: '2026-05-30',
      deckId: 'curriculo',
      cardId: 'curriculo-1',
    });
  });

  it('ignores non-reminder notification responses', () => {
    const openFocusLens = jest.fn();

    const didRoute = routeFocusLensReminderResponse({
      response: makeResponse({ kind: 'other-kind' }),
      openFocusLens,
    });

    expect(didRoute).toBe(false);
    expect(openFocusLens).not.toHaveBeenCalled();
  });
});
