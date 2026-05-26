import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import { Animated, StyleSheet } from 'react-native';
import * as Reanimated from 'react-native-reanimated';
import { triggerDiagnosticHaptic } from '../../utils/diagnosticHaptics';

import { HomeScreen } from '../HomeScreen';
import { CardScreen } from '../CardScreen';
import { ReviewScreen } from '../ReviewScreen';
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference';
import { getDeckById } from '../../data/decks';
import * as LocaleContextModule from '../../i18n/LocaleContext';
import { DEFAULT_LOCALE, type Locale } from '../../i18n/types';
import { translations } from '../../i18n/translations';
import {
  getArchivedResult,
  initDeckState,
  loadDeckState,
  markDeckCompleted,
  saveResponse,
} from '../../storage/deckStorage';
import { loadMetrics } from '../../storage/metricsStorage';

jest.setTimeout(20000);

jest.mock('../../hooks/useReducedMotionPreference', () => ({
  useReducedMotionPreference: jest.fn(),
}));

jest.mock('../../utils/diagnosticHaptics', () => ({
  triggerDiagnosticHaptic: jest.fn(() => Promise.resolve()),
}));

type TestRoute =
  | { name: 'Home'; params?: { entry?: 'onboarding-first-run' } }
  | { name: 'Card'; params: { deckId: string } }
  | { name: 'Review'; params: { deckId: string } };

async function renderReviewScreen(deckId: string, navigation: Record<string, unknown>) {
  const screen = render(
    <ReviewScreen
      navigation={navigation as never}
      route={{ key: 'Review', name: 'Review', params: { deckId } } as never}
    />
  );

  await act(async () => {});

  return screen;
}

function FlowHarness() {
  const [route, setRoute] = React.useState<TestRoute>({ name: 'Home' });

  const setNamedRoute = (
    name: TestRoute['name'],
    params?: { deckId: string } | { entry?: 'onboarding-first-run' }
  ) => {
    if (name === 'Card') {
      setRoute({ name: 'Card', params: params as { deckId: string } });
      return;
    }

    if (name === 'Review') {
      setRoute({ name: 'Review', params: params as { deckId: string } });
      return;
    }

    setRoute({ name: 'Home', params: params as { entry?: 'onboarding-first-run' } | undefined });
  };

  const navigation = {
    navigate: (name: TestRoute['name'], params?: { deckId: string } | { entry?: 'onboarding-first-run' }) => setNamedRoute(name, params),
    replace: (name: TestRoute['name'], params?: { deckId: string } | { entry?: 'onboarding-first-run' }) => setNamedRoute(name, params),
    goBack: () => setRoute({ name: 'Home' }),
    canGoBack: () => route.name !== 'Home',
  };

  if (route.name === 'Card') {
    return (
      <CardScreen
        navigation={navigation as never}
        route={{ key: 'Card', name: 'Card', params: route.params } as never}
      />
    );
  }

  if (route.name === 'Review') {
    return (
      <ReviewScreen
        navigation={navigation as never}
        route={{ key: 'Review', name: 'Review', params: route.params } as never}
      />
    );
  }

  return (
    <HomeScreen
      navigation={navigation as never}
      route={{ key: 'Home', name: 'Home', params: route.params } as never}
    />
  );
}

describe('critical app flow', () => {
  const reviewNavigation = {
    navigate: jest.fn(),
    replace: jest.fn(),
    goBack: jest.fn(),
    canGoBack: () => true,
  };

  async function seedCompletedReviewDeck(deckId: 'portfolio' | 'curriculo', flaggedCount = 2) {
    const deck = getDeckById(deckId);
    if (!deck) {
      throw new Error(`Deck ${deckId} not found`);
    }

    await initDeckState(deckId);

    for (const [index, card] of deck.cards.entries()) {
      await saveResponse(
        deckId,
        card.id,
        index < flaggedCount ? 'preciso-melhorar' : 'ja-fiz'
      );
    }

    await markDeckCompleted(deckId);
  }

  async function openHomeDeck(getByTestId: (matcher: RegExp | string) => any, deckId: string) {
    await waitFor(() => expect(getByTestId(`home-card-${deckId}`)).toBeTruthy());
    fireEvent.press(getByTestId(`home-card-${deckId}`));
  }

  async function expectCardProgress(getByTestId: (matcher: RegExp | string) => any, progress: string) {
    await waitFor(() =>
      expect(getByTestId('card-header-progress-tap-target').props.accessibilityValue).toMatchObject({ text: progress })
    );
  }

  async function swipeHomeDeckRight(
    getByTestId: (matcher: RegExp | string) => unknown,
    deckId: string,
    translationX = 160
  ) {
    await waitFor(() => expect(getByTestId(`home-card-wrap-${deckId}`)).toBeTruthy());

    const card = getByTestId(`home-card-wrap-${deckId}`);

    act(() => {
      fireEvent(card, 'gestureStart', { translationX: 0, translationY: 0 });
      fireEvent(card, 'gestureUpdate', { translationX, translationY: 0 });
      fireEvent(card, 'gestureEnd', { translationX, translationY: 0 });
      fireEvent(card, 'gestureFinalize', { translationX, translationY: 0 });
    });
  }

  async function dragHomeDeck(
    getByTestId: (matcher: RegExp | string) => unknown,
    deckId: string,
    translationX: number
  ) {
    await waitFor(() => expect(getByTestId(`home-card-wrap-${deckId}`)).toBeTruthy());

    const card = getByTestId(`home-card-wrap-${deckId}`);

    act(() => {
      fireEvent(card, 'gestureStart', { translationX: 0, translationY: 0 });
      fireEvent(card, 'gestureUpdate', { translationX, translationY: 0 });
    });

    return card;
  }

  async function answerDeck(
    getByTestId: (matcher: RegExp | string) => any,
    totalCards: number,
    responseTestId: 'card-response-confirm' | 'card-response-needs-work',
    startingCardNumber = 1
  ) {
    const endingCardNumber = startingCardNumber + totalCards - 1;

    for (let cardNumber = startingCardNumber; cardNumber <= endingCardNumber; cardNumber += 1) {
      await waitFor(() => expect(getByTestId(responseTestId)).toBeTruthy());
      fireEvent.press(getByTestId(responseTestId));

      if (cardNumber < endingCardNumber) {
        await expectCardProgress(getByTestId, `${String(cardNumber + 1).padStart(2, '0')}/${String(endingCardNumber).padStart(2, '0')}`);
      }
    }
  }

  async function completeDeck(
    getByTestId: (matcher: RegExp | string) => any,
    deckId: string,
    totalCards: number,
    responseTestId: 'card-response-confirm' | 'card-response-needs-work'
  ) {
    await openHomeDeck(getByTestId, deckId);
    await answerDeck(getByTestId, totalCards, responseTestId);
  }

  beforeEach(async () => {
    jest.restoreAllMocks();
    (useReducedMotionPreference as jest.Mock).mockReturnValue(false);
    jest.spyOn(Animated, 'timing').mockImplementation(((value, config) => ({
      start: (callback?: (result: { finished: boolean }) => void) => {
        (value as { setValue: (next: unknown) => void }).setValue(config.toValue as unknown);
        callback?.({ finished: true });
      },
      stop: jest.fn(),
      reset: jest.fn(),
    })) as typeof Animated.timing);
    (triggerDiagnosticHaptic as jest.Mock).mockClear();
    await AsyncStorage.clear();
  });

  it('fires a deck-start haptic after committed deck entry', async () => {
    const { getByTestId } = render(<FlowHarness />);

    await openHomeDeck(getByTestId, 'portfolio');

    await waitFor(() =>
      expect(triggerDiagnosticHaptic).toHaveBeenCalledWith('deck-start')
    );
  });

  it('does not fire haptics for a cancelled home-card drag', async () => {
    const { getByTestId } = render(<FlowHarness />);

    await waitFor(() => expect(getByTestId('home-card-portfolio')).toBeTruthy());
    const card = await dragHomeDeck(getByTestId, 'portfolio', 24);

    act(() => {
      fireEvent(card, 'gestureEnd', { translationX: 24, translationY: 0 });
      fireEvent(card, 'gestureFinalize', { translationX: 24, translationY: 0 });
    });

    await waitFor(() => expect(getByTestId('home-card-portfolio')).toBeTruthy());
    expect(triggerDiagnosticHaptic).not.toHaveBeenCalled();
  });

  it('fires confirm and completion haptics after committed answer persistence', async () => {
    const { getByTestId } = render(<FlowHarness />);

    await openHomeDeck(getByTestId, 'portfolio');
    await waitFor(() => expect(getByTestId('card-response-confirm')).toBeTruthy());
    (triggerDiagnosticHaptic as jest.Mock).mockClear();

    fireEvent.press(getByTestId('card-response-confirm'));
    await expectCardProgress(getByTestId, '02/10');

    await waitFor(() =>
      expect(triggerDiagnosticHaptic).toHaveBeenCalledWith('answer-confirm')
    );

    (triggerDiagnosticHaptic as jest.Mock).mockClear();
    await answerDeck(getByTestId, 9, 'card-response-confirm', 2);
    await waitFor(() => expect(getByTestId('review-summary-title')).toBeTruthy());

    const calls = (triggerDiagnosticHaptic as jest.Mock).mock.calls.map((entry) => entry[0]);
    expect(calls.filter((cue) => cue === 'answer-confirm')).toHaveLength(9);
    expect(calls.filter((cue) => cue === 'deck-complete')).toHaveLength(1);
  });

  it('completes a deck, expands review details, and returns home with updated progress', async () => {
    const { getByTestId, queryByTestId } = render(<FlowHarness />);

    await waitFor(() => expect(getByTestId('home-card-portfolio')).toBeTruthy());

    await openHomeDeck(getByTestId, 'portfolio');

    await waitFor(() => expect(getByTestId('card-response-needs-work')).toBeTruthy());
    expect(getByTestId('card-stack-back-secondary')).toBeTruthy();
    expect(getByTestId('card-stack-back-primary')).toBeTruthy();
    expect(queryByTestId('card-stack-back-tertiary')).toBeNull();

    fireEvent.press(getByTestId('card-response-needs-work'));
    await expectCardProgress(getByTestId, '02/10');
    expect(getByTestId('card-affirmation')).toBeTruthy();

    fireEvent.press(getByTestId('card-response-needs-work'));
    await expectCardProgress(getByTestId, '03/10');

    await answerDeck(getByTestId, 8, 'card-response-needs-work', 3);

    await waitFor(() => expect(getByTestId('review-summary-title')).toBeTruthy());
    await waitFor(() => expect(getByTestId('review-item-details-portfolio-1')).toBeTruthy(), { timeout: 4000 });

    fireEvent.press(getByTestId('review-item-portfolio-1'));

    await waitFor(() => expect(queryByTestId('review-item-details-portfolio-1')).toBeNull());
    expect(getByTestId('review-item-portfolio-1')).toBeTruthy();

    fireEvent.press(getByTestId('review-item-portfolio-1'));

    await waitFor(() => expect(getByTestId('review-item-details-portfolio-1')).toBeTruthy());

    fireEvent.press(getByTestId('review-back-action'));

    await waitFor(() => expect(getByTestId('home-card-portfolio')).toBeTruthy());

    await expect(loadMetrics()).resolves.toEqual({
      deckStarts: { portfolio: 1 },
      deckCompletions: { portfolio: 1 },
      crossDeckEngagements: 0,
    });
  });

  it('resumes an in-progress deck from the first unanswered card after tapping the header area', async () => {
    const { getByTestId } = render(<FlowHarness />);

    await openHomeDeck(getByTestId, 'curriculo');

    await waitFor(() => expect(getByTestId('card-response-confirm')).toBeTruthy());
    fireEvent.press(getByTestId('card-response-confirm'));
    await expectCardProgress(getByTestId, '02/12');

    await waitFor(() => expect(getByTestId('card-response-needs-work')).toBeTruthy());
    fireEvent.press(getByTestId('card-response-needs-work'));

    await expectCardProgress(getByTestId, '03/12');

    await waitFor(() => expect(getByTestId('card-header-progress-tap-target')).toBeTruthy());
    fireEvent.press(getByTestId('card-header-progress-tap-target'));

    await waitFor(() => expect(getByTestId('home-card-curriculo')).toBeTruthy());

    await openHomeDeck(getByTestId, 'curriculo');

    await waitFor(() => expect(getByTestId('card-response-confirm')).toBeTruthy());
  });

  it('advances after a response even when the fade animation is cancelled', async () => {
    jest.spyOn(Reanimated, 'withTiming').mockImplementation(((value, _config, callback) => {
      callback?.(false);
      return value;
    }) as typeof Reanimated.withTiming);

    const { getByTestId } = render(<FlowHarness />);

    await openHomeDeck(getByTestId, 'portfolio');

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
    const { getByTestId, queryByTestId } = render(<FlowHarness />);

    await openHomeDeck(getByTestId, 'portfolio');

    await waitFor(() =>
      expect(getByTestId('card-response-guidance')).toBeTruthy()
    );

    fireEvent.press(getByTestId('card-response-confirm'));

    await expectCardProgress(getByTestId, '02/10');
    await waitFor(() =>
      expect(queryByTestId('card-response-guidance')).toBeNull()
    );
  });

  it('shows a confirm wave while the chosen response is committing', async () => {
    const { getByTestId } = render(<FlowHarness />);

    await openHomeDeck(getByTestId, 'portfolio');

    await waitFor(() => expect(getByTestId('card-response-confirm')).toBeTruthy());
    fireEvent.press(getByTestId('card-response-confirm'));

    await waitFor(() => expect(getByTestId('card-response-wave-ja-fiz')).toBeTruthy());
  });

  it('shows a needs-work wave while the chosen response is committing', async () => {
    const { getByTestId } = render(<FlowHarness />);

    await openHomeDeck(getByTestId, 'portfolio');

    await waitFor(() => expect(getByTestId('card-response-needs-work')).toBeTruthy());
    fireEvent.press(getByTestId('card-response-needs-work'));

    await waitFor(() => expect(getByTestId('card-response-wave-preciso-melhorar')).toBeTruthy());
  });

  it('lets the user undo the latest answer and return to the previous card', async () => {
    const { getByTestId, queryByTestId } = render(<FlowHarness />);

    await openHomeDeck(getByTestId, 'portfolio');

    await waitFor(() => expect(getByTestId('card-response-confirm')).toBeTruthy());
    expect(queryByTestId('card-undo-action')).toBeNull();

    fireEvent.press(getByTestId('card-response-confirm'));

    await expectCardProgress(getByTestId, '02/10');
    expect(getByTestId('card-undo-action')).toBeTruthy();

    fireEvent.press(getByTestId('card-undo-action'));

    await expectCardProgress(getByTestId, '01/10');
    expect(queryByTestId('card-undo-action')).toBeNull();
    await expect(loadDeckState('portfolio')).resolves.toMatchObject({
      answers: {},
    });
  });

  it('lets the user undo the latest "precisa melhorar" answer and return to the previous card', async () => {
    const { getByTestId, queryByTestId } = render(<FlowHarness />);

    await openHomeDeck(getByTestId, 'portfolio');

    await waitFor(() => expect(getByTestId('card-response-needs-work')).toBeTruthy());
    expect(queryByTestId('card-undo-action')).toBeNull();

    fireEvent.press(getByTestId('card-response-needs-work'));

    await expectCardProgress(getByTestId, '02/10');
    expect(getByTestId('card-undo-action')).toBeTruthy();

    fireEvent.press(getByTestId('card-undo-action'));

    await expectCardProgress(getByTestId, '01/10');
    expect(queryByTestId('card-undo-action')).toBeNull();
    await expect(loadDeckState('portfolio')).resolves.toMatchObject({
      answers: {},
    });
  });

  it('keeps the current card visible when undo fails and shows the error inline', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    jest.spyOn(require('../../storage/deckStorage'), 'deleteResponseAndReturnState').mockRejectedValueOnce(new Error('boom'));

    const { getByTestId } = render(<FlowHarness />);

    await openHomeDeck(getByTestId, 'portfolio');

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

  it('defaults to the reduced-motion path until the accessibility preference is resolved', async () => {
    (useReducedMotionPreference as jest.Mock).mockReturnValue(null);
    const withSpringSpy = jest.spyOn(Reanimated, 'withSpring');
    const deck = getDeckById('portfolio');

    if (!deck) {
      throw new Error('Expected portfolio deck to exist for test setup.');
    }

    await AsyncStorage.setItem(
      'deck_state_portfolio',
      JSON.stringify({
        deckId: 'portfolio',
        answers: {
          [deck.cards[0].id]: {
            cardId: deck.cards[0].id,
            response: 'preciso-melhorar',
            timestamp: Date.now(),
          },
        },
        startedAt: Date.now(),
        completedAt: Date.now(),
        archivedAt: null,
      })
    );

    const navigation = {
      navigate: jest.fn(),
      replace: jest.fn(),
      goBack: jest.fn(),
      canGoBack: () => true,
    };

    const { getByTestId } = await renderReviewScreen('portfolio', navigation);

    await waitFor(() => expect(getByTestId('review-summary-title')).toBeTruthy());
    expect(withSpringSpy).not.toHaveBeenCalled();
  });

  it('cancels the automatic first-card expansion when the user opens another review card during the intro', async () => {
    jest.useFakeTimers();
    const deck = getDeckById('portfolio');

    if (!deck) {
      throw new Error('Expected portfolio deck to exist for test setup.');
    }

    await AsyncStorage.setItem(
      'deck_state_portfolio',
      JSON.stringify({
        deckId: 'portfolio',
        answers: {
          [deck.cards[0].id]: {
            cardId: deck.cards[0].id,
            response: 'preciso-melhorar',
            timestamp: Date.now(),
          },
          [deck.cards[1].id]: {
            cardId: deck.cards[1].id,
            response: 'preciso-melhorar',
            timestamp: Date.now(),
          },
        },
        startedAt: Date.now(),
        completedAt: Date.now(),
        archivedAt: null,
      })
    );

    const navigation = {
      navigate: jest.fn(),
      replace: jest.fn(),
      goBack: jest.fn(),
      canGoBack: () => true,
    };

    const { getByTestId, queryByTestId } = await renderReviewScreen('portfolio', navigation);

    await waitFor(() => expect(getByTestId('review-summary-title')).toBeTruthy());
    expect(queryByTestId('review-item-details-portfolio-1')).toBeNull();

    await act(async () => {
      jest.advanceTimersByTime(260);
    });

    fireEvent.press(getByTestId('review-item-portfolio-1'));

    await act(async () => {
      jest.advanceTimersByTime(1200);
    });

    await waitFor(() => expect(getByTestId('review-item-details-portfolio-1')).toBeTruthy());
    expect(queryByTestId('review-item-details-portfolio-2')).toBeNull();
    jest.useRealTimers();
  });

  it('records cross-deck engagement when a completed user starts the other deck', async () => {
    const { getByTestId } = render(<FlowHarness />);

    await openHomeDeck(getByTestId, 'portfolio');
    await answerDeck(getByTestId, 10, 'card-response-confirm');

    await waitFor(() => expect(getByTestId('review-summary-title')).toBeTruthy());
    fireEvent.press(getByTestId('review-back-action'));

    await waitFor(() => expect(getByTestId('home-card-curriculo')).toBeTruthy());
    await openHomeDeck(getByTestId, 'curriculo');

    await waitFor(() => expect(getByTestId('card-response-confirm')).toBeTruthy());

    await expect(loadMetrics()).resolves.toEqual({
      deckStarts: { portfolio: 1, curriculo: 1 },
      deckCompletions: { portfolio: 1 },
      crossDeckEngagements: 1,
    });
  });

  it('switches the home screen locale without changing the flow', async () => {
    let locale: Locale = DEFAULT_LOCALE;
    const setLocale = jest.fn(async (nextLocale: Locale) => {
      locale = nextLocale;
    });
    const t = (key: string, params?: Record<string, string | number>) => {
      const template = translations[locale][key] ?? translations[DEFAULT_LOCALE][key] ?? key;
      return template.replace(/\{(\w+)\}/g, (_, token) => {
        const value = params?.[token];
        return value !== undefined ? String(value) : `{${token}}`;
      });
    };

    jest.spyOn(LocaleContextModule, 'useLocale').mockImplementation(() => ({
      locale,
      setLocale,
      t,
    }));

    const screen = render(<FlowHarness />);
    const { getByTestId, rerender } = screen;

    await waitFor(() => expect(getByTestId('home-card-curriculo')).toBeTruthy());
    fireEvent.press(getByTestId('home-menu-trigger'));

    await waitFor(() => expect(getByTestId('home-menu-language-action')).toBeTruthy());
    fireEvent.press(getByTestId('home-menu-language-action'));
    await act(async () => {});
    rerender(<FlowHarness />);

    await waitFor(() => expect(setLocale).toHaveBeenCalledWith('en'));
    await waitFor(() => expect(getByTestId('home-card-curriculo')).toBeTruthy());
  });

  it('starts an untouched deck when the user right-swipes the home card', async () => {
    const { getByTestId } = render(<FlowHarness />);

    await waitFor(() => expect(getByTestId('home-card-portfolio')).toBeTruthy());
    await swipeHomeDeckRight(getByTestId, 'portfolio');

    await waitFor(() => expect(getByTestId('card-response-confirm')).toBeTruthy());
    await expect(loadDeckState('portfolio')).resolves.toMatchObject({
      deckId: 'portfolio',
      startedAt: expect.any(Number),
    });
  });

  it('shows live swipe feedback while dragging a home card and still opens the deck on release', async () => {
    const { getByTestId } = render(<FlowHarness />);

    await waitFor(() => expect(getByTestId('home-card-portfolio')).toBeTruthy());

    const card = await dragHomeDeck(getByTestId, 'portfolio', 36);
    const idleHintLabel = getByTestId('home-swipe-hint-label-idle-portfolio');
    const armedHintLabel = getByTestId('home-swipe-hint-label-armed-portfolio');

    expect(StyleSheet.flatten(idleHintLabel.props.style).opacity).toBeGreaterThan(0);
    expect(StyleSheet.flatten(armedHintLabel.props.style).opacity).toBe(0);

    act(() => {
      fireEvent(card, 'gestureUpdate', { translationX: 180, translationY: 0 });
    });

    expect(StyleSheet.flatten(getByTestId('home-swipe-hint-label-idle-portfolio').props.style).opacity).toBe(0);
    expect(StyleSheet.flatten(getByTestId('home-swipe-hint-label-armed-portfolio').props.style).opacity).toBe(1);

    act(() => {
      fireEvent(card, 'gestureEnd', { translationX: 180, translationY: 0 });
      fireEvent(card, 'gestureFinalize', { translationX: 180, translationY: 0 });
    });

    await waitFor(() => expect(getByTestId('card-response-confirm')).toBeTruthy());
  });

  it('resumes an in-progress deck from the next unanswered card when the home card is right-swiped', async () => {
    const deck = getDeckById('curriculo');

    if (!deck) {
      throw new Error('Expected curriculo deck to exist for test setup.');
    }

    await initDeckState('curriculo');
    await saveResponse('curriculo', deck.cards[0].id, 'ja-fiz');

    const { getByTestId } = render(<FlowHarness />);

    await waitFor(() => expect(getByTestId('home-card-curriculo')).toBeTruthy());
    await swipeHomeDeckRight(getByTestId, 'curriculo');

    await expectCardProgress(getByTestId, '02/12');
    await waitFor(() => expect(getByTestId('card-response-confirm')).toBeTruthy());
  });

  it('reopens review from a completed deck without archiving or resetting answers', async () => {
    const { getByTestId } = render(<FlowHarness />);

    await completeDeck(getByTestId, 'portfolio', 10, 'card-response-needs-work');

    await waitFor(() => expect(getByTestId('review-summary-title')).toBeTruthy());
    fireEvent.press(getByTestId('review-back-action'));

    await waitFor(() => expect(getByTestId('home-card-portfolio')).toBeTruthy());
    fireEvent.press(getByTestId('home-card-portfolio'));

    await waitFor(() => expect(getByTestId('review-summary-title')).toBeTruthy());

    await expect(loadDeckState('portfolio')).resolves.toMatchObject({
      deckId: 'portfolio',
      completedAt: expect.any(Number),
    });
    await expect(getArchivedResult('portfolio')).resolves.toBeNull();
  });

  it('reopens review from a completed deck when the home card is right-swiped', async () => {
    const { getByTestId } = render(<FlowHarness />);

    await completeDeck(getByTestId, 'curriculo', 12, 'card-response-needs-work');

    await waitFor(() => expect(getByTestId('review-summary-title')).toBeTruthy());
    fireEvent.press(getByTestId('review-back-action'));

    await waitFor(() => expect(getByTestId('home-card-curriculo')).toBeTruthy());
    await swipeHomeDeckRight(getByTestId, 'curriculo');

    await waitFor(() => expect(getByTestId('review-summary-title')).toBeTruthy());
    await expect(getArchivedResult('curriculo')).resolves.toBeNull();
  });

  it('retakes a completed deck only after confirmation and archives the previous result from review', async () => {
    const { getByTestId, queryByTestId } = render(<FlowHarness />);

    await completeDeck(getByTestId, 'curriculo', 12, 'card-response-needs-work');

    await waitFor(() => expect(getByTestId('review-summary-title')).toBeTruthy());
    expect(queryByTestId('review-retake-confirm-action')).toBeNull();

    await waitFor(() => expect(getByTestId('review-retake-action')).toBeTruthy(), { timeout: 3000 });
    fireEvent.press(getByTestId('review-retake-action'));

    await waitFor(() => expect(getByTestId('review-retake-confirm-action')).toBeTruthy());
    fireEvent.press(getByTestId('review-retake-confirm-action'));

    await waitFor(async () => {
      await expect(getArchivedResult('curriculo')).resolves.toMatchObject({
        deckId: 'curriculo',
        flaggedCards: expect.any(Array),
        archivedAt: expect.any(Number),
      });
    });
    await waitFor(async () => {
      await expect(loadDeckState('curriculo')).resolves.toEqual({
        deckId: 'curriculo',
        answers: {},
        startedAt: null,
        completedAt: null,
        archivedAt: null,
      });
    });

    await waitFor(() => expect(getByTestId('home-card-curriculo')).toBeTruthy());
  });

  it('keeps the saved review result when the user cancels retake from review', async () => {
    const { getByTestId, queryByTestId } = render(<FlowHarness />);

    await completeDeck(getByTestId, 'curriculo', 12, 'card-response-needs-work');

    await waitFor(() => expect(getByTestId('review-summary-title')).toBeTruthy());

    await waitFor(() => expect(getByTestId('review-retake-action')).toBeTruthy(), { timeout: 3000 });
    fireEvent.press(getByTestId('review-retake-action'));

    await waitFor(() => expect(getByTestId('review-retake-cancel-action')).toBeTruthy());
    fireEvent.press(getByTestId('review-retake-cancel-action'));

    await waitFor(() => expect(getByTestId('review-summary-title')).toBeTruthy());
    expect(queryByTestId('review-retake-confirm-action')).toBeNull();
    await expect(loadDeckState('curriculo')).resolves.toMatchObject({
      deckId: 'curriculo',
      completedAt: expect.any(Number),
    });
    await expect(getArchivedResult('curriculo')).resolves.toBeNull();
  });

  it('keeps the review visible when retake fails and shows the error inline', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    jest.spyOn(require('../../storage/deckStorage'), 'archiveResult').mockRejectedValueOnce(new Error('boom'));

    const { getByTestId } = render(<FlowHarness />);

    await completeDeck(getByTestId, 'curriculo', 12, 'card-response-needs-work');

    await waitFor(() => expect(getByTestId('review-summary-title')).toBeTruthy());

    await waitFor(() => expect(getByTestId('review-retake-action')).toBeTruthy(), { timeout: 3000 });
    fireEvent.press(getByTestId('review-retake-action'));
    await waitFor(() => expect(getByTestId('review-retake-confirm-action')).toBeTruthy());

    fireEvent.press(getByTestId('review-retake-confirm-action'));

    await waitFor(() => expect(getByTestId('review-retake-zone')).toBeTruthy());
    expect(getByTestId('review-summary-title')).toBeTruthy();
    expect(getByTestId('review-retake-confirm-action')).toBeTruthy();
  });

  it('shows the first expanded review item and retake action immediately when reduced motion is enabled', async () => {
    (useReducedMotionPreference as jest.Mock).mockReturnValue(true);
    await seedCompletedReviewDeck('portfolio');

    const { getByTestId } = await renderReviewScreen('portfolio', reviewNavigation);

    await waitFor(() => expect(getByTestId('review-summary-title')).toBeTruthy());
    expect(getByTestId('review-item-details-portfolio-1')).toBeTruthy();
    expect(getByTestId('review-retake-action')).toBeTruthy();
  });

  it('shows the completed-deck panel and keeps retake available when all items are approved', async () => {
    (useReducedMotionPreference as jest.Mock).mockReturnValue(true);
    await seedCompletedReviewDeck('portfolio', 0);

    const { getByTestId, getByText, queryByTestId } = await renderReviewScreen('portfolio', reviewNavigation);

    await waitFor(() => expect(getByTestId('review-summary-title')).toBeTruthy());
    expect(getByTestId('review-completed-panel')).toBeTruthy();
    expect(getByTestId('review-completed-visual')).toBeTruthy();
    expect(getByText('10 itens verificados sem pontos críticos.')).toBeTruthy();
    expect(queryByTestId('review-item-portfolio-1')).toBeNull();
    expect(getByTestId('review-retake-action')).toBeTruthy();
  });

  it('localizes the completed-deck supporting copy for pt-BR and en', async () => {
    const makeTranslator = (locale: Locale) => (key: string, params?: Record<string, string | number>) => {
      const template = translations[locale][key] ?? translations[DEFAULT_LOCALE][key] ?? key;
      return template.replace(/\{(\w+)\}/g, (_, token) => {
        const value = params?.[token];
        return value !== undefined ? String(value) : `{${token}}`;
      });
    };

    (useReducedMotionPreference as jest.Mock).mockReturnValue(true);
    await seedCompletedReviewDeck('portfolio', 0);

    jest.spyOn(LocaleContextModule, 'useLocale').mockImplementation(() => ({
      locale: 'pt-BR',
      setLocale: jest.fn(async () => {}),
      t: makeTranslator('pt-BR'),
    }));
    const pt = await renderReviewScreen('portfolio', reviewNavigation);
    await waitFor(() => expect(pt.getByText('10 itens verificados sem pontos críticos.')).toBeTruthy());

    jest.spyOn(LocaleContextModule, 'useLocale').mockImplementation(() => ({
      locale: 'en',
      setLocale: jest.fn(async () => {}),
      t: makeTranslator('en'),
    }));
    const en = await renderReviewScreen('portfolio', reviewNavigation);
    await waitFor(() => expect(en.getByText('10 items checked with no critical points.')).toBeTruthy());
  });

  it('keeps the first review item and retake action hidden until the intro sequence completes in normal motion', async () => {
    await seedCompletedReviewDeck('curriculo');

    const { getByTestId, queryByTestId } = await renderReviewScreen('curriculo', reviewNavigation);

    await waitFor(() => expect(getByTestId('review-summary-title')).toBeTruthy());
    expect(queryByTestId('review-item-details-curriculo-1')).toBeNull();
    expect(queryByTestId('review-retake-action')).toBeNull();

    await waitFor(() => expect(getByTestId('review-item-details-curriculo-1')).toBeTruthy(), { timeout: 2000 });
    await waitFor(() => expect(getByTestId('review-retake-action')).toBeTruthy(), { timeout: 2000 });
  });
});







