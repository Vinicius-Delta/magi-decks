import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import { Animated } from 'react-native';

import { HomeScreen } from '../HomeScreen';
import { CardScreen } from '../CardScreen';
import { ReviewScreen } from '../ReviewScreen';
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference';
import { getDeckById } from '../../data/decks';
import * as LocaleContextModule from '../../i18n/LocaleContext';
import { DEFAULT_LOCALE, type Locale } from '../../i18n/types';
import { translations } from '../../i18n/translations';
import { getArchivedResult, loadDeckState } from '../../storage/deckStorage';
import { loadMetrics } from '../../storage/metricsStorage';
import { useAppSession } from '../../appSession/AppSessionContext';
import { mockPostHogCapture, resetMockPostHog } from '../../analytics/testing/mockPostHog';

jest.setTimeout(20000);

jest.mock('../../hooks/useReducedMotionPreference', () => ({
  useReducedMotionPreference: jest.fn(),
}));

jest.mock('../../appSession/AppSessionContext', () => ({
  useAppSession: jest.fn(),
}));

type TestRoute =
  | { name: 'Home'; params?: { entry?: 'onboarding-first-run' } }
  | { name: 'Card'; params: { deckId: string } }
  | { name: 'Review'; params: { deckId: string } };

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
    resetMockPostHog();
    (useReducedMotionPreference as jest.Mock).mockReturnValue(false);
    (useAppSession as jest.Mock).mockReturnValue({
      requestUserDataReset: jest.fn(async () => {}),
    });
    jest.spyOn(Animated, 'timing').mockImplementation(((value, config) => ({
      start: (callback?: (result: { finished: boolean }) => void) => {
        (value as { setValue: (next: unknown) => void }).setValue(config.toValue as unknown);
        callback?.({ finished: true });
      },
      stop: jest.fn(),
      reset: jest.fn(),
    })) as typeof Animated.timing);
    await AsyncStorage.clear();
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

    expect(mockPostHogCapture).toHaveBeenCalledWith(
      'deck_started',
      expect.objectContaining({ deck_id: 'portfolio', has_completed_other_deck: false })
    );
    expect(mockPostHogCapture).toHaveBeenCalledWith(
      'deck_completed',
      expect.objectContaining({ deck_id: 'portfolio', flagged_count: 10 })
    );
    expect(
      mockPostHogCapture.mock.calls.filter(([eventName]) => eventName === 'card_answered')
    ).toHaveLength(10);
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

});






