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

  async function openDeck(getByLabelText: (matcher: RegExp | string) => unknown, actionLabel: RegExp) {
    await waitFor(() => expect(getByLabelText(actionLabel)).toBeTruthy());
    fireEvent.press(getByLabelText(actionLabel));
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
    getByLabelText: (matcher: RegExp | string) => unknown,
    getByText: (matcher: RegExp | string) => unknown,
    totalCards: number,
    responseLabel: RegExp | string,
    startingCardNumber = 1
  ) {
    const endingCardNumber = startingCardNumber + totalCards - 1;

    for (let cardNumber = startingCardNumber; cardNumber <= endingCardNumber; cardNumber += 1) {
      await waitFor(() => expect(getByLabelText(responseLabel)).toBeTruthy());
      fireEvent.press(getByLabelText(responseLabel));

      if (cardNumber < endingCardNumber) {
        await waitFor(() => expect(getByLabelText(new RegExp(`^Progresso do deck: 0*${cardNumber + 1}/`))).toBeTruthy());
      }
    }
  }

  async function completeDeck(
    getByLabelText: (matcher: RegExp | string) => unknown,
    getByText: (matcher: RegExp | string) => unknown,
    deckTitle: RegExp,
    totalCards: number,
    responseLabel: RegExp | string
  ) {
    await openDeck(getByLabelText, deckTitle);
    await answerDeck(getByLabelText, getByText, totalCards, responseLabel);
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
    const { getByLabelText, getByTestId, getByText, queryByLabelText, queryByTestId, queryByText, queryAllByText } = render(<FlowHarness />);

    await waitFor(() => expect(getByText('Decks de diagnóstico')).toBeTruthy());
    expect(getByText('LinkedIn')).toBeTruthy();
    expect(getByText('0/11')).toBeTruthy();

    await openDeck(getByLabelText, /Começar deck Portf/i);

    await waitFor(() => expect(getByLabelText('Responder precisa melhorar')).toBeTruthy());
    expect(queryByText('EVIDENCIAS')).toBeNull();
    expect(queryAllByText('Vou melhorar').length).toBeGreaterThan(0);
    expect(queryAllByText('Confirmo').length).toBeGreaterThan(0);
    expect(getByTestId('card-stack-back-secondary')).toBeTruthy();
    expect(getByTestId('card-stack-back-primary')).toBeTruthy();
    expect(queryByTestId('card-stack-back-tertiary')).toBeNull();

    fireEvent.press(getByLabelText('Responder precisa melhorar'));
    await waitFor(() => expect(getByLabelText('Progresso do deck: 02/10. Toque para voltar ao início.')).toBeTruthy());
    expect(getByLabelText('Progresso do deck: 02/10. Toque para voltar ao início.')).toBeTruthy();
    expect(getByText(/Cada case.*problema definido/i)).toBeTruthy();
    expect(
      getByText(
        'Sem um problema definido, o case parece relatório de atividades.'
      )
    ).toBeTruthy();
    fireEvent.press(getByLabelText('Responder precisa melhorar'));
    await waitFor(() => expect(getByLabelText('Progresso do deck: 03/10. Toque para voltar ao início.')).toBeTruthy());

    expect(
      getByText(/quem avalia.*pensou/i)
    ).toBeTruthy();
    expect(queryByText('Contexto ou pesquisa')).toBeNull();
    expect(queryByText('Alternativas exploradas')).toBeNull();
    expect(queryByText('Decisões e iterações')).toBeNull();

    await answerDeck(getByLabelText, getByText, 8, 'Responder precisa melhorar', 3);

    await waitFor(() => expect(getByText(/Revise estes \d+ pontos no seu .+:/)).toBeTruthy());
    expect(getByText(/Revise estes \d+ pontos no seu .+:/)).toBeTruthy();
    expect(queryByText(/Como fazer/i)).toBeNull();
    expect(queryByText(/Como fazer/i)).toBeNull();
    expect(queryByText(/Pense como uma história/i)).toBeNull();
    await waitFor(() => expect(getByText('COMECE POR AQUI')).toBeTruthy());
    await waitFor(() => expect(getByText(/Como fazer/i)).toBeTruthy(), { timeout: 4000 });
    expect(getByText(/Como fazer/i)).toBeTruthy();
    expect(queryAllByText(/Pense como uma história/i)).toHaveLength(1);
    expect(getByText('Abra cada case com uma frase de contexto')).toBeTruthy();
    expect(getByText('Siga o processo de forma sequencial')).toBeTruthy();
    expect(getByText(/Termine com resultados mensur/i)).toBeTruthy();

    fireEvent.press(getByLabelText(/Minimizar item Meus cases têm narrativa clara/i));

    await waitFor(() => expect(queryByText(/POR QUE ISSO IMPORTA/i)).toBeNull());
    expect(queryByText(/Como fazer/i)).toBeNull();
    expect(getByText('COMECE POR AQUI')).toBeTruthy();

    fireEvent.press(getByLabelText(/Detalhes do item .*problema definido/i));

    await waitFor(() =>
      expect(queryAllByText('Sem um problema definido, o case parece relatório de atividades.')).toHaveLength(1)
    );
    expect(getByText(/Cada case.*problema definido/i)).toBeTruthy();
    expect(queryByText(/Pense como uma história/i)).toBeNull();
    expect(queryByText('Abra cada case com uma frase de contexto')).toBeNull();

    fireEvent.press(getByLabelText('Voltar ao início'));

    await waitFor(() => expect(getByText('Decks de diagnóstico')).toBeTruthy());
    expect(getByText('10/10')).toBeTruthy();
    expect(queryByText('Ver resumo')).toBeNull();
    expect(queryByLabelText('Refazer deck')).toBeNull();

    await expect(loadMetrics()).resolves.toEqual({
      deckStarts: { portfolio: 1 },
      deckCompletions: { portfolio: 1 },
      crossDeckEngagements: 0,
    });
  });

  it('resumes an in-progress deck from the first unanswered card after tapping the header area', async () => {
    const { getByLabelText, getByTestId, getByText } = render(<FlowHarness />);

    await openDeck(getByLabelText, /Começar deck Curr/i);

    await waitFor(() => expect(getByLabelText('Responder está claro')).toBeTruthy());
    fireEvent.press(getByLabelText('Responder está claro'));

    await waitFor(() => expect(getByLabelText('Responder precisa melhorar')).toBeTruthy());
    fireEvent.press(getByLabelText('Responder precisa melhorar'));

    await waitFor(() => expect(getByLabelText('Progresso do deck: 03/12. Toque para voltar ao início.')).toBeTruthy());

    await waitFor(() => expect(getByTestId('card-header-progress-tap-target')).toBeTruthy());
    fireEvent.press(getByTestId('card-header-progress-tap-target'));

    await waitFor(() => expect(getByText('2/12')).toBeTruthy());

    await openDeck(getByLabelText, /Continuar deck Curr/i);

    await waitFor(() => expect(getByLabelText('Responder está claro')).toBeTruthy());
  });

  it('advances after a response even when the fade animation is cancelled', async () => {
    jest.spyOn(Reanimated, 'withTiming').mockImplementation(((value, _config, callback) => {
      callback?.(false);
      return value;
    }) as typeof Reanimated.withTiming);

    const { getByLabelText, getByText } = render(<FlowHarness />);

    await openDeck(getByLabelText, /Começar deck Portf/i);

    await waitFor(() => expect(getByLabelText('Responder está claro')).toBeTruthy());
    fireEvent.press(getByLabelText('Responder está claro'));

    await waitFor(() => expect(getByLabelText('Progresso do deck: 02/10. Toque para voltar ao início.')).toBeTruthy());
    await expect(loadDeckState('portfolio')).resolves.toMatchObject({
      answers: {
        'portfolio-1': expect.objectContaining({ response: 'ja-fiz' }),
      },
    });
  });

  it('keeps the response guidance visible until the first answer', async () => {
    const { getByLabelText, getByText, queryByText, queryAllByText, getAllByText } = render(<FlowHarness />);

    await openDeck(getByLabelText, /Começar deck Portf/i);

    await waitFor(() =>
      expect(getByText('Como responder')).toBeTruthy()
    );
    expect(
      getAllByText('Confirmo').length
    ).toBeGreaterThan(0);
    expect(
      getByText('Confirmo quando este ponto já convence quem avalia.')
    ).toBeTruthy();
    expect(
      getAllByText('Vou melhorar').length
    ).toBeGreaterThan(0);
    expect(
      getByText('Vou melhorar vai para a revisão.')
    ).toBeTruthy();
    expect(
      getByText('Toque em uma resposta para continuar. Deslize o card se preferir.')
    ).toBeTruthy();

    fireEvent.press(getByLabelText('Responder está claro'));

    await waitFor(() => expect(getByLabelText('Progresso do deck: 02/10. Toque para voltar ao início.')).toBeTruthy());
    await waitFor(() =>
      expect(queryByText('Como responder')).toBeNull()
    );
    // 'Vou melhorar' button is still present for the next card — only hint block disappears
    expect(
      queryByText('Confirmo quando este ponto já convence quem avalia.')
    ).toBeNull();
    expect(
      queryByText('Vou melhorar vai para a revisão.')
    ).toBeNull();
    expect(
      queryByText('Toque em uma resposta para continuar. Deslize o card se preferir.')
    ).toBeNull();
  });

  it('lets the user undo the latest answer and return to the previous card', async () => {
    const { getByLabelText, getByText, queryByLabelText } = render(<FlowHarness />);

    await openDeck(getByLabelText, /Começar deck Portf/i);

    await waitFor(() => expect(getByLabelText('Responder está claro')).toBeTruthy());
    expect(queryByLabelText('Desfazer última resposta')).toBeNull();

    fireEvent.press(getByLabelText('Responder está claro'));

    await waitFor(() => expect(getByLabelText('Progresso do deck: 02/10. Toque para voltar ao início.')).toBeTruthy());
    expect(getByLabelText('Desfazer última resposta')).toBeTruthy();

    fireEvent.press(getByLabelText('Desfazer última resposta'));

    await waitFor(() => expect(getByLabelText('Progresso do deck: 01/10. Toque para voltar ao início.')).toBeTruthy());
    expect(queryByLabelText('Desfazer última resposta')).toBeNull();
    await expect(loadDeckState('portfolio')).resolves.toMatchObject({
      answers: {},
    });
  });

  it('lets the user undo the latest "precisa melhorar" answer and return to the previous card', async () => {
    const { getByLabelText, getByText, queryByLabelText } = render(<FlowHarness />);

    await openDeck(getByLabelText, /Começar deck Portf/i);

    await waitFor(() => expect(getByLabelText('Responder precisa melhorar')).toBeTruthy());
    expect(queryByLabelText('Desfazer última resposta')).toBeNull();

    fireEvent.press(getByLabelText('Responder precisa melhorar'));

    await waitFor(() => expect(getByLabelText('Progresso do deck: 02/10. Toque para voltar ao início.')).toBeTruthy());
    expect(getByLabelText('Desfazer última resposta')).toBeTruthy();

    fireEvent.press(getByLabelText('Desfazer última resposta'));

    await waitFor(() => expect(getByLabelText('Progresso do deck: 01/10. Toque para voltar ao início.')).toBeTruthy());
    expect(queryByLabelText('Desfazer última resposta')).toBeNull();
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
    expect(getByText('Cada case começa com o problema definido')).toBeTruthy();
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

    await waitFor(() => expect(getByText(/Nenhum ponto crítico identificado nesta rodada/)).toBeTruthy());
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

    expect(idleHintLabel.props.children).toEqual('Deslize para\nabrir');
    expect(armedHintLabel.props.children).toEqual('Solte para\nabrir');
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







