import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { Alert, Animated } from 'react-native';
import * as Reanimated from 'react-native-reanimated';

import { HomeScreen } from '../HomeScreen';
import { CardScreen } from '../CardScreen';
import { ReviewScreen } from '../ReviewScreen';
import { getArchivedResult, loadDeckState } from '../../storage/deckStorage';
import { loadMetrics } from '../../storage/metricsStorage';

jest.setTimeout(20000);

type TestRoute =
  | { name: 'Home' }
  | { name: 'Card'; params: { deckId: string } }
  | { name: 'Review'; params: { deckId: string } };

function FlowHarness() {
  const [route, setRoute] = React.useState<TestRoute>({ name: 'Home' });

  const setNamedRoute = (name: TestRoute['name'], params?: { deckId: string }) => {
    if (name === 'Card') {
      setRoute({ name: 'Card', params: params! });
      return;
    }

    if (name === 'Review') {
      setRoute({ name: 'Review', params: params! });
      return;
    }

    setRoute({ name: 'Home' });
  };

  const navigation = {
    navigate: (name: TestRoute['name'], params?: { deckId: string }) => setNamedRoute(name, params),
    replace: (name: TestRoute['name'], params?: { deckId: string }) => setNamedRoute(name, params),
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
      route={{ key: 'Home', name: 'Home' } as never}
    />
  );
}

describe('critical app flow', () => {
  async function openDeck(getByLabelText: (matcher: RegExp | string) => unknown, actionLabel: RegExp) {
    await waitFor(() => expect(getByLabelText(actionLabel)).toBeTruthy());
    fireEvent.press(getByLabelText(actionLabel));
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
        await waitFor(() => expect(getByText(new RegExp(`${String(cardNumber + 1).padStart(2, '0')}/`))).toBeTruthy());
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
    const { getAllByLabelText, getByLabelText, getByText, queryByLabelText, queryByText } = render(<FlowHarness />);

    await waitFor(() => expect(getByText('Decks de diagnóstico')).toBeTruthy());
    expect(getByText('Cada deck avalia uma parte da candidatura.')).toBeTruthy();

    await openDeck(getByLabelText, /Começar deck Portf/i);

    await waitFor(() => expect(getByText('01/10')).toBeTruthy());
    expect(queryByText('EVIDENCIAS')).toBeNull();
    expect(getByText('Precisa melhorar')).toBeTruthy();
    expect(getByText('Está claro')).toBeTruthy();

    fireEvent.press(getByLabelText('Responder precisa melhorar'));
    await waitFor(() => expect(getByText('02/10')).toBeTruthy());
    fireEvent.press(getByLabelText('Responder precisa melhorar'));
    await waitFor(() => expect(getByText('03/10')).toBeTruthy());

    expect(getByText('Seu case mostra processo, não só resultado?')).toBeTruthy();
    expect(
      getByText('Quem avalia precisa entender como você pensou, testou, decidiu e ajustou a solução.')
    ).toBeTruthy();
    expect(queryByText('Contexto ou pesquisa')).toBeNull();
    expect(queryByText('Alternativas exploradas')).toBeNull();
    expect(queryByText('Decisões e iterações')).toBeNull();

    await answerDeck(getByLabelText, getByText, 8, 'Responder precisa melhorar', 3);

    await waitFor(() => expect(getByText('10 itens para trabalhar')).toBeTruthy());

    const [reviewItem] = getAllByLabelText(/Detalhes do item Meus estudos de caso/i);
    fireEvent.press(reviewItem);

    await waitFor(() => expect(getByText(/DICA COMPLETA/i)).toBeTruthy());
    expect(getByText(/Como fazer/i)).toBeTruthy();
    expect(getByText(/Sem uma narrativa clara/i)).toBeTruthy();
    expect(getByText('Abra cada case com uma frase de contexto: O problema era...')).toBeTruthy();
    expect(getByText('Siga com seu processo de forma sequencial')).toBeTruthy();
    expect(getByText('Termine com resultados mensuráveis')).toBeTruthy();

    fireEvent.press(reviewItem);

    await waitFor(() => expect(queryByText(/DICA COMPLETA/i)).toBeNull());
    expect(queryByText(/Como fazer/i)).toBeNull();

    fireEvent.press(getByLabelText('Voltar ao inicio'));

    await waitFor(() => expect(getByText('Decks de diagnóstico')).toBeTruthy());
    expect(getByText('10/10 itens checados')).toBeTruthy();
    expect(getByText('Ver resumo')).toBeTruthy();
    expect(queryByLabelText('Refazer avaliação')).toBeNull();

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

    await waitFor(() => expect(getByText('03/12')).toBeTruthy());

    await waitFor(() => expect(getByTestId('card-header-progress-tap-target')).toBeTruthy());
    fireEvent.press(getByTestId('card-header-progress-tap-target'));

    await waitFor(() => expect(getByText('2/12 itens checados')).toBeTruthy());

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

    await waitFor(() => expect(getByText('01/10')).toBeTruthy());
    fireEvent.press(getByLabelText('Responder está claro'));

    await waitFor(() => expect(getByText('02/10')).toBeTruthy());
    await expect(loadDeckState('portfolio')).resolves.toMatchObject({
      answers: {
        'portfolio-1': expect.objectContaining({ response: 'ja-fiz' }),
      },
    });
  });

  it('records cross-deck engagement when a completed user starts the other deck', async () => {
    const { getByLabelText, getByText } = render(<FlowHarness />);

    await openDeck(getByLabelText, /Começar deck Portf/i);
    await answerDeck(getByLabelText, getByText, 10, 'Responder está claro');

    await waitFor(() => expect(getByText(/Nenhum ponto crítico identificado/)).toBeTruthy());
    fireEvent.press(getByLabelText('Voltar ao inicio'));

    await waitFor(() => expect(getByText('Decks de diagnóstico')).toBeTruthy());
    await openDeck(getByLabelText, /Começar deck Curr/i);

    await waitFor(() => expect(getByLabelText('Responder está claro')).toBeTruthy());

    await expect(loadMetrics()).resolves.toEqual({
      deckStarts: { portfolio: 1, curriculo: 1 },
      deckCompletions: { portfolio: 1 },
      crossDeckEngagements: 1,
    });
  });

  it('reopens review from a completed deck without archiving or resetting answers', async () => {
    const { getByLabelText, getByText } = render(<FlowHarness />);

    await completeDeck(getByLabelText, getByText, /Começar deck Portf/i, 10, 'Responder precisa melhorar');

    await waitFor(() => expect(getByText('10 itens para trabalhar')).toBeTruthy());
    fireEvent.press(getByLabelText('Voltar ao inicio'));

    await waitFor(() => expect(getByText('Decks de diagnóstico')).toBeTruthy());
    fireEvent.press(getByLabelText(/Ver resumo deck Portf/i));

    await waitFor(() => expect(getByText('10 itens para trabalhar')).toBeTruthy());

    await expect(loadDeckState('portfolio')).resolves.toMatchObject({
      deckId: 'portfolio',
      completedAt: expect.any(Number),
    });
    await expect(getArchivedResult('portfolio')).resolves.toBeNull();
  });

  it('retakes a completed deck only after confirmation and archives the previous result from review', async () => {
    const { getByLabelText, getByText } = render(<FlowHarness />);

    await completeDeck(getByLabelText, getByText, /Começar deck Curr/i, 12, 'Responder precisa melhorar');

    await waitFor(() => expect(getByText('12 itens para trabalhar')).toBeTruthy());

    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation((_title, _message, buttons) => {
      const confirmAction = buttons?.find((button) => button.text === 'Refazer');
      confirmAction?.onPress?.();
    });

    fireEvent.press(getByLabelText('Refazer avaliação'));

    await waitFor(() => expect(alertSpy).toHaveBeenCalled());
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

    await waitFor(() => expect(getByText('0/12 itens checados')).toBeTruthy());
  });

  it('keeps the saved review result when the user cancels retake from review', async () => {
    const { getByLabelText, getByText } = render(<FlowHarness />);

    await completeDeck(getByLabelText, getByText, /Começar deck Curr/i, 12, 'Responder precisa melhorar');

    await waitFor(() => expect(getByText('12 itens para trabalhar')).toBeTruthy());

    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation((_title, _message, buttons) => {
      const cancelAction = buttons?.find((button) => button.text === 'Cancelar');
      cancelAction?.onPress?.();
    });

    fireEvent.press(getByLabelText('Refazer avaliação'));

    await waitFor(() => expect(alertSpy).toHaveBeenCalled());
    await waitFor(() => expect(getByText('12 itens para trabalhar')).toBeTruthy());
    await expect(loadDeckState('curriculo')).resolves.toMatchObject({
      deckId: 'curriculo',
      completedAt: expect.any(Number),
    });
    await expect(getArchivedResult('curriculo')).resolves.toBeNull();
  });
});
