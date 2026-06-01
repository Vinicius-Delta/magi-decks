import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import * as Reanimated from 'react-native-reanimated';

import { CardScreen } from '../CardScreen';
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference';
import { triggerDiagnosticHaptic } from '../../utils/diagnosticHaptics';
import { triggerSonicFeedback } from '../../utils/sonicFeedback';
import * as LocaleContextModule from '../../i18n/LocaleContext';
import { DEFAULT_LOCALE, type Locale } from '../../i18n/types';
import { translations } from '../../i18n/translations';
import { getDeckById } from '../../data/decks';
import * as DeckStorage from '../../storage/deckStorage';
import { initDeckState, loadDeckState } from '../../storage/deckStorage';
import type { DeckState } from '../../types';

jest.mock('../../hooks/useReducedMotionPreference', () => ({
  useReducedMotionPreference: jest.fn(),
}));

jest.mock('../../utils/diagnosticHaptics', () => ({
  triggerDiagnosticHaptic: jest.fn(() => Promise.resolve()),
}));

jest.mock('../../utils/sonicFeedback', () => ({
  triggerSonicFeedback: jest.fn(),
}));

function makeTranslator(locale: Locale) {
  return (key: string, params?: Record<string, string | number>) => {
    const template = translations[locale][key] ?? translations[DEFAULT_LOCALE][key] ?? key;
    return template.replace(/\{(\w+)\}/g, (_, token) => {
      const value = params?.[token];
      return value !== undefined ? String(value) : `{${token}}`;
    });
  };
}

function mockLocale(locale: Locale) {
  const value = {
    locale,
    setLocale: jest.fn(async () => {}),
    t: makeTranslator(locale),
  };

  jest.spyOn(LocaleContextModule, 'useLocale').mockImplementation(() => value);
}

async function renderCardScreen(deckId: string) {
  const navigation = {
    navigate: jest.fn(),
    replace: jest.fn(),
    goBack: jest.fn(),
    canGoBack: () => true,
  };

  const screen = render(
    <CardScreen
      navigation={navigation as never}
      route={{ key: 'Card', name: 'Card', params: { deckId } } as never}
    />
  );

  await waitFor(() => expect(screen.getByTestId('card-header-progress-tap-target')).toBeTruthy());

  return {
    ...screen,
    navigation,
  };
}

function buildMockDeckState(
  deckId: string,
  answers: DeckState['answers']
): DeckState {
  return {
    deckId,
    answers,
    startedAt: null,
    completedAt: null,
    archivedAt: null,
  };
}

async function expectCardProgress(getByTestId: (matcher: RegExp | string) => any, progress: string) {
  await waitFor(() =>
    expect(getByTestId('card-header-progress-tap-target').props.accessibilityValue).toMatchObject({ text: progress })
  );
}

describe('CardScreen', () => {
  beforeEach(async () => {
    jest.restoreAllMocks();
    (useReducedMotionPreference as jest.Mock).mockReturnValue(false);
    mockLocale('pt-BR');
    (triggerDiagnosticHaptic as jest.Mock).mockClear();
    (triggerSonicFeedback as jest.Mock).mockClear();
    await AsyncStorage.clear();
  });

  it('fires answer cues at commit intent and keeps haptics after persistence', async () => {
    await initDeckState('portfolio');
    let resolveSaveResponse: ((state: DeckState) => void) | null = null;

    jest.spyOn(DeckStorage, 'saveResponseAndReturnState').mockImplementation(
      () =>
        new Promise<DeckState>((resolve) => {
          resolveSaveResponse = resolve;
        })
    );

    const { getByTestId, navigation } = await renderCardScreen('portfolio');

    await waitFor(() => expect(getByTestId('card-response-confirm')).toBeTruthy());
    fireEvent.press(getByTestId('card-response-confirm'));

    expect(triggerSonicFeedback).toHaveBeenCalledWith('answer-confirm');
    expect(triggerDiagnosticHaptic).not.toHaveBeenCalled();

    expect(resolveSaveResponse).not.toBeNull();
    await act(async () => {
      resolveSaveResponse!(
        buildMockDeckState('portfolio', {
          'portfolio-1': {
            cardId: 'portfolio-1',
            response: 'ja-fiz',
            timestamp: Date.now(),
          },
        })
      );
    });

    await expectCardProgress(getByTestId, '02/10');
    await waitFor(() => expect(triggerDiagnosticHaptic).toHaveBeenCalledWith('answer-confirm'));
    expect(navigation.replace).not.toHaveBeenCalled();
  });

  it('plays only deck-complete on the final card and waits for persistence before navigating', async () => {
    await initDeckState('portfolio');
    const deck = getDeckById('portfolio');

    if (!deck) {
      throw new Error('Expected portfolio deck to exist for final-card test setup.');
    }

    for (const card of deck.cards.slice(0, -1)) {
      await DeckStorage.saveResponse('portfolio', card.id, 'ja-fiz');
    }

    let resolveSaveResponse: ((state: DeckState) => void) | null = null;

    jest.spyOn(DeckStorage, 'saveResponseAndReturnState').mockImplementation(
      () =>
        new Promise<DeckState>((resolve) => {
          resolveSaveResponse = resolve;
        })
    );

    const { getByTestId, navigation } = await renderCardScreen('portfolio');

    await waitFor(() => expect(getByTestId('card-response-confirm')).toBeTruthy());
    fireEvent.press(getByTestId('card-response-confirm'));

    expect(triggerSonicFeedback).not.toHaveBeenCalled();
    expect(triggerDiagnosticHaptic).not.toHaveBeenCalled();

    expect(resolveSaveResponse).not.toBeNull();
    await act(async () => {
      resolveSaveResponse!(
        buildMockDeckState(
          'portfolio',
          Object.fromEntries(
            deck.cards.map((card) => [
              card.id,
              {
                cardId: card.id,
                response: 'ja-fiz',
                timestamp: Date.now(),
              },
            ])
          )
        )
      );
    });

    await waitFor(() => expect(triggerSonicFeedback).toHaveBeenCalledWith('deck-complete'));
    expect(triggerSonicFeedback).not.toHaveBeenCalledWith('answer-confirm');
    await waitFor(() => expect(triggerDiagnosticHaptic).toHaveBeenCalledWith('deck-complete'));
    await waitFor(() => expect(navigation.replace).toHaveBeenCalledWith('Review', { deckId: 'portfolio' }));
  });

  it('advances after a response even when the fade animation is cancelled', async () => {
    await initDeckState('portfolio');
    jest.spyOn(Reanimated, 'withTiming').mockImplementation(((value, _config, callback) => {
      callback?.(false);
      return value;
    }) as typeof Reanimated.withTiming);

    const { getByTestId } = await renderCardScreen('portfolio');

    await waitFor(() => expect(getByTestId('card-response-confirm')).toBeTruthy());
    fireEvent.press(getByTestId('card-response-confirm'));

    await expectCardProgress(getByTestId, '02/10');
    await expect(loadDeckState('portfolio')).resolves.toMatchObject({
      answers: {
        'portfolio-1': expect.objectContaining({ response: 'ja-fiz' }),
      },
    });
  });

  it('keeps the response guidance visible until the first answer', async () => {
    await initDeckState('portfolio');
    const { getByTestId, queryByTestId } = await renderCardScreen('portfolio');

    await waitFor(() => expect(getByTestId('card-response-guidance')).toBeTruthy());
    fireEvent.press(getByTestId('card-response-confirm'));

    await expectCardProgress(getByTestId, '02/10');
    await waitFor(() => expect(queryByTestId('card-response-guidance')).toBeNull());
  });

  it('shows a confirm wave while the chosen response is committing', async () => {
    await initDeckState('portfolio');
    const { getByTestId } = await renderCardScreen('portfolio');

    await waitFor(() => expect(getByTestId('card-response-confirm')).toBeTruthy());
    fireEvent.press(getByTestId('card-response-confirm'));

    await waitFor(() => expect(getByTestId('card-response-wave-ja-fiz')).toBeTruthy());
  });

  it('shows a needs-work wave while the chosen response is committing', async () => {
    await initDeckState('portfolio');
    const { getByTestId } = await renderCardScreen('portfolio');

    await waitFor(() => expect(getByTestId('card-response-needs-work')).toBeTruthy());
    fireEvent.press(getByTestId('card-response-needs-work'));

    await waitFor(() => expect(getByTestId('card-response-wave-preciso-melhorar')).toBeTruthy());
  });

  it('does not play feedback on cancelled swipe gestures', async () => {
    await initDeckState('portfolio');
    const { getByTestId, navigation } = await renderCardScreen('portfolio');

    const gestureSurface = getByTestId('card-gesture-surface');
    fireEvent(gestureSurface, 'gestureStart', { translationX: 0, translationY: 0 });
    fireEvent(gestureSurface, 'gestureUpdate', { translationX: 20, translationY: 0 });
    fireEvent(gestureSurface, 'gestureEnd', { translationX: 20, translationY: 0 });
    fireEvent(gestureSurface, 'gestureFinalize', { translationX: 20, translationY: 0 });

    await waitFor(() => expect(getByTestId('card-response-confirm')).toBeTruthy());
    expect(triggerDiagnosticHaptic).not.toHaveBeenCalled();
    expect(triggerSonicFeedback).not.toHaveBeenCalled();
    expect(navigation.replace).not.toHaveBeenCalled();
  });

  it('lets the user undo the latest answer and return to the previous card', async () => {
    await initDeckState('portfolio');
    const { getByTestId, queryByTestId } = await renderCardScreen('portfolio');

    await waitFor(() => expect(getByTestId('card-response-confirm')).toBeTruthy());
    expect(queryByTestId('card-undo-action')).toBeNull();

    fireEvent.press(getByTestId('card-response-confirm'));

    await expectCardProgress(getByTestId, '02/10');
    expect(getByTestId('card-undo-action')).toBeTruthy();

    fireEvent.press(getByTestId('card-undo-action'));

    await expectCardProgress(getByTestId, '01/10');
    expect(queryByTestId('card-undo-action')).toBeNull();
    await expect(loadDeckState('portfolio')).resolves.toMatchObject({ answers: {} });
    expect(triggerSonicFeedback).toHaveBeenCalledWith('undo-reverse');
  });

  it('lets the user undo the latest needs-work answer and return to the previous card', async () => {
    await initDeckState('portfolio');
    const { getByTestId, queryByTestId } = await renderCardScreen('portfolio');

    await waitFor(() => expect(getByTestId('card-response-needs-work')).toBeTruthy());
    expect(queryByTestId('card-undo-action')).toBeNull();

    fireEvent.press(getByTestId('card-response-needs-work'));

    await expectCardProgress(getByTestId, '02/10');
    expect(getByTestId('card-undo-action')).toBeTruthy();

    fireEvent.press(getByTestId('card-undo-action'));

    await expectCardProgress(getByTestId, '01/10');
    expect(queryByTestId('card-undo-action')).toBeNull();
    await expect(loadDeckState('portfolio')).resolves.toMatchObject({ answers: {} });
    expect(triggerSonicFeedback).toHaveBeenCalledWith('undo-reverse');
  });

  it('keeps the current card visible when undo fails and shows the error inline', async () => {
    await initDeckState('portfolio');
    jest.spyOn(console, 'error').mockImplementation(() => {});
    jest.spyOn(DeckStorage, 'deleteResponseAndReturnState').mockRejectedValueOnce(new Error('boom'));

    const { getByTestId } = await renderCardScreen('portfolio');

    await waitFor(() => expect(getByTestId('card-response-confirm')).toBeTruthy());
    fireEvent.press(getByTestId('card-response-confirm'));

    await expectCardProgress(getByTestId, '02/10');
    fireEvent.press(getByTestId('card-undo-action'));

    await waitFor(() => expect(getByTestId('card-inline-error')).toBeTruthy());
    expect(getByTestId('card-affirmation')).toBeTruthy();
    await expect(loadDeckState('portfolio')).resolves.toMatchObject({
      answers: {
        'portfolio-1': expect.objectContaining({ response: 'ja-fiz' }),
      },
    });
  });
});
