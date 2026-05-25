import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import { Animated, StyleSheet } from 'react-native';
import * as Reanimated from 'react-native-reanimated';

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
      expect(getByTestId('card-header-progress-tap-target').props.accessibilityValue).toEqual({ text: progress })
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
    await AsyncStorage.clear();
  });

  it('completes a deck, expands review details, and returns home with updated progress', async () => {
    const { getByTestId, queryByLabelText, queryByTestId } = render(<FlowHarness />);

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
    expect(queryByLabelText('Refazer deck')).toBeNull();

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

    const { getByLabelText, getByText } = render(<FlowHarness />);

    await openDeck(getByLabelText, /Começar deck Portf/i);

    await waitFor(() => expect(getByLabelText('Responder está claro')).toBeTruthy());
    fireEvent.press(getByLabelText('Responder está claro'));

    await waitFor(() => expect(getByLabelText('Progresso do deck: 02/10. Toque para voltar ao início.')).toBeTruthy());
    fireEvent.press(getByLabelText('Desfazer última resposta'));

    await waitFor(() => expect(getByText(/Não foi possível carregar este deck agora\./i)).toBeTruthy());
    expect(getByText('Cada case começa com o problema definido?')).toBeTruthy();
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

    const { getByText } = await renderReviewScreen('portfolio', navigation);

    await waitFor(() => expect(getByText(/Revise estes \d+ pontos no seu .+:/)).toBeTruthy());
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

    const { getByLabelText, getByText, queryByText, queryAllByText } = await renderReviewScreen('portfolio', navigation);

    await waitFor(() => expect(getByText(/Revise estes \d+ pontos no seu .+:/)).toBeTruthy());
    expect(queryByText(/Como fazer/i)).toBeNull();

    await act(async () => {
      jest.advanceTimersByTime(260);
    });

    fireEvent.press(getByLabelText(/Detalhes do item .*problema definido/i));

    await act(async () => {
      jest.advanceTimersByTime(1200);
    });

    await waitFor(() => expect(queryAllByText('Sem um problema definido, o case parece relatório de atividades.')).toHaveLength(1));
    expect(getByText(/Cada case.*problema definido/i)).toBeTruthy();
    expect(queryByText(/Pense como uma história/i)).toBeNull();
    jest.useRealTimers();
  });

  it('records cross-deck engagement when a completed user starts the other deck', async () => {
    const { getByLabelText, getByText } = render(<FlowHarness />);

    await openDeck(getByLabelText, /Começar deck Portf/i);
    await answerDeck(getByLabelText, getByText, 10, 'Responder está claro');

    await waitFor(() => expect(getByText(/Tudo aprovado nesta rodada/)).toBeTruthy());
    fireEvent.press(getByLabelText('Voltar ao início'));

    await waitFor(() => expect(getByText('Decks de diagnóstico')).toBeTruthy());
    await openDeck(getByLabelText, /Começar deck Curr/i);

    await waitFor(() => expect(getByLabelText('Responder está claro')).toBeTruthy());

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
    const { getByTestId, getByText, rerender } = screen;

    await waitFor(() => expect(getByText('Decks de diagnóstico')).toBeTruthy());
    fireEvent.press(getByTestId('home-menu-trigger'));

    await waitFor(() => expect(getByText('English')).toBeTruthy());
    fireEvent.press(getByText('English'));
    await act(async () => {});
    rerender(<FlowHarness />);

    await waitFor(() => expect(getByText('Diagnostic decks')).toBeTruthy());
  });

  it('starts an untouched deck when the user right-swipes the home card', async () => {
    const { getByLabelText, getByTestId, getByText } = render(<FlowHarness />);

    await waitFor(() => expect(getByText(/Decks de diagn/i)).toBeTruthy());
    await swipeHomeDeckRight(getByTestId, 'portfolio');

    await waitFor(() => expect(getByLabelText(/Responder est/i)).toBeTruthy());
    await expect(loadDeckState('portfolio')).resolves.toMatchObject({
      deckId: 'portfolio',
      startedAt: expect.any(Number),
    });
  });

  it('shows live swipe feedback while dragging a home card and still opens the deck on release', async () => {
    const { getByLabelText, getByTestId, getByText } = render(<FlowHarness />);

    await waitFor(() => expect(getByText(/Decks de diagn/i)).toBeTruthy());

    const card = await dragHomeDeck(getByTestId, 'portfolio', 36);
    const idleHintLabel = getByTestId('home-swipe-hint-label-idle-portfolio');
    const armedHintLabel = getByTestId('home-swipe-hint-label-armed-portfolio');

    expect(idleHintLabel.props.children.props.children).toEqual('Deslize');
    expect(armedHintLabel.props.children.props.children).toEqual('Solte');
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

    await waitFor(() => expect(getByLabelText(/Responder est/i)).toBeTruthy());
  });

  it('resumes an in-progress deck from the next unanswered card when the home card is right-swiped', async () => {
    const deck = getDeckById('curriculo');

    if (!deck) {
      throw new Error('Expected curriculo deck to exist for test setup.');
    }

    await initDeckState('curriculo');
    await saveResponse('curriculo', deck.cards[0].id, 'ja-fiz');

    const { getByLabelText, getByTestId, getByText } = render(<FlowHarness />);

    await waitFor(() => expect(getByText(/Decks de diagn/i)).toBeTruthy());
    await swipeHomeDeckRight(getByTestId, 'curriculo');

    await waitFor(() => expect(getByLabelText(/Progresso do deck: 02\/12/)).toBeTruthy());
    await waitFor(() => expect(getByLabelText(/Responder est/i)).toBeTruthy());
  });

  it('reopens review from a completed deck without archiving or resetting answers', async () => {
    const { getByLabelText, getByText } = render(<FlowHarness />);

    await completeDeck(getByLabelText, getByText, /Começar deck Portf/i, 10, 'Responder precisa melhorar');

    await waitFor(() => expect(getByText(/Revise estes \d+ pontos no seu .+:/)).toBeTruthy());
    fireEvent.press(getByLabelText('Voltar ao início'));

    await waitFor(() => expect(getByText('Decks de diagnóstico')).toBeTruthy());
    fireEvent.press(getByLabelText(/Ver resumo deck Portf/i));

    await waitFor(() => expect(getByText(/Revise estes \d+ pontos no seu .+:/)).toBeTruthy());

    await expect(loadDeckState('portfolio')).resolves.toMatchObject({
      deckId: 'portfolio',
      completedAt: expect.any(Number),
    });
    await expect(getArchivedResult('portfolio')).resolves.toBeNull();
  });

  it('reopens review from a completed deck when the home card is right-swiped', async () => {
    const { getByLabelText, getByTestId, getByText } = render(<FlowHarness />);

    await completeDeck(getByLabelText, getByText, /Come.*deck Curr/i, 12, 'Responder precisa melhorar');

    await waitFor(() => expect(getByText(/Revise estes \d+ pontos no seu .+:/)).toBeTruthy());
    fireEvent.press(getByLabelText(/Voltar ao in/i));

    await waitFor(() => expect(getByText(/Decks de diagn/i)).toBeTruthy());
    await swipeHomeDeckRight(getByTestId, 'curriculo');

    await waitFor(() => expect(getByText(/Revise estes \d+ pontos no seu .+:/)).toBeTruthy());
    await expect(getArchivedResult('curriculo')).resolves.toBeNull();
  });

  it('retakes a completed deck only after confirmation and archives the previous result from review', async () => {
    const { getByLabelText, getByText, queryByText, queryAllByText } = render(<FlowHarness />);

    await completeDeck(getByLabelText, getByText, /Começar deck Curr/i, 12, 'Responder precisa melhorar');

    await waitFor(() => expect(getByText(/Revise estes \d+ pontos no seu .+:/)).toBeTruthy());
    expect(queryByText('Refazer deck?')).toBeNull();
    expect(queryByText('Cancelar')).toBeNull();

    await waitFor(() => expect(getByLabelText('Refazer deck')).toBeTruthy(), { timeout: 3000 });
    fireEvent.press(getByLabelText('Refazer deck'));

    await waitFor(() => expect(getByText('Refazer deck?')).toBeTruthy());
    expect(getByText(/Isso arquiva este resultado e reinicia o deck/i)).toBeTruthy();
    fireEvent.press(getByLabelText('Confirmar refazer avaliação'));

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

    await waitFor(() => expect(getByText('0/12')).toBeTruthy());
  });

  it('keeps the saved review result when the user cancels retake from review', async () => {
    const { getByLabelText, getByText, queryByText, queryAllByText } = render(<FlowHarness />);

    await completeDeck(getByLabelText, getByText, /Começar deck Curr/i, 12, 'Responder precisa melhorar');

    await waitFor(() => expect(getByText(/Revise estes \d+ pontos no seu .+:/)).toBeTruthy());

    await waitFor(() => expect(getByLabelText('Refazer deck')).toBeTruthy(), { timeout: 3000 });
    fireEvent.press(getByLabelText('Refazer deck'));

    await waitFor(() => expect(getByText('Refazer deck?')).toBeTruthy());
    fireEvent.press(getByLabelText('Cancelar refazer avaliação'));

    await waitFor(() => expect(getByText(/Revise estes \d+ pontos no seu .+:/)).toBeTruthy());
    expect(queryByText('Refazer deck?')).toBeNull();
    expect(queryByText(/Isso arquiva este resultado e reinicia o deck/i)).toBeNull();
    await expect(loadDeckState('curriculo')).resolves.toMatchObject({
      deckId: 'curriculo',
      completedAt: expect.any(Number),
    });
    await expect(getArchivedResult('curriculo')).resolves.toBeNull();
  });

  it('keeps the review visible when retake fails and shows the error inline', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    jest.spyOn(require('../../storage/deckStorage'), 'archiveResult').mockRejectedValueOnce(new Error('boom'));

    const { getByLabelText, getByText } = render(<FlowHarness />);

    await completeDeck(getByLabelText, getByText, /Começar deck Curr/i, 12, 'Responder precisa melhorar');

    await waitFor(() => expect(getByText(/Revise estes \d+ pontos no seu .+:/)).toBeTruthy());

    await waitFor(() => expect(getByLabelText('Refazer deck')).toBeTruthy(), { timeout: 3000 });
    fireEvent.press(getByLabelText('Refazer deck'));
    await waitFor(() => expect(getByText('Refazer deck?')).toBeTruthy());

    fireEvent.press(getByLabelText('Confirmar refazer avaliação'));

    await waitFor(() => expect(getByText(/Não foi possível reiniciar esta avaliação agora/i)).toBeTruthy());
    expect(getByText(/Revise estes \d+ pontos no seu .+:/)).toBeTruthy();
    expect(getByText(/Isso arquiva este resultado e reinicia o deck/i)).toBeTruthy();
  });

  it('shows the first expanded review item and retake action immediately when reduced motion is enabled', async () => {
    (useReducedMotionPreference as jest.Mock).mockReturnValue(true);
    await seedCompletedReviewDeck('portfolio');

    const { getByLabelText, getByText } = await renderReviewScreen('portfolio', reviewNavigation);

    await waitFor(() => expect(getByText(/Revise estes \d+ pontos no seu .+:/)).toBeTruthy());
    expect(getByText(/Como fazer/i)).toBeTruthy();
    expect(getByText(/Como fazer/i)).toBeTruthy();
    expect(getByLabelText('Refazer deck')).toBeTruthy();
  });

  it('keeps the first review item and retake action hidden until the intro sequence completes in normal motion', async () => {
    await seedCompletedReviewDeck('curriculo');

    const { getByLabelText, getByText, queryByLabelText, queryByText } = await renderReviewScreen('curriculo', reviewNavigation);

    await waitFor(() => expect(getByText(/Revise estes \d+ pontos no seu .+:/)).toBeTruthy());
    expect(queryByText(/Como fazer/i)).toBeNull();
    expect(queryByLabelText('Refazer deck')).toBeNull();

    await waitFor(() => expect(getByText(/Como fazer/i)).toBeTruthy(), { timeout: 2000 });
    await waitFor(() => expect(getByLabelText('Refazer deck')).toBeTruthy(), { timeout: 2000 });
  });
});







