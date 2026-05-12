import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { Animated } from 'react-native';

import { HomeScreen } from '../HomeScreen';
import { CardScreen } from '../CardScreen';
import { ReviewScreen } from '../ReviewScreen';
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
  async function openDeck(getByLabelText: (matcher: RegExp | string) => unknown, deckTitle: RegExp) {
    await waitFor(() => expect(getByLabelText(deckTitle)).toBeTruthy());
    fireEvent.press(getByLabelText(deckTitle));
  }

  async function answerDeck(
    getByLabelText: (matcher: RegExp | string) => unknown,
    getByText: (matcher: RegExp | string) => unknown,
    totalCards: number,
    responseLabel: RegExp | string
  ) {
    for (let cardNumber = 1; cardNumber <= totalCards; cardNumber += 1) {
      await waitFor(() => expect(getByLabelText(responseLabel)).toBeTruthy());
      fireEvent.press(getByLabelText(responseLabel));

      if (cardNumber < totalCards) {
        const nextCardLabel = new RegExp(`CARTÃO\\s*${String(cardNumber + 1).padStart(2, '0')}`);
        await waitFor(() => expect(getByText(nextCardLabel)).toBeTruthy());
      }
    }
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
    const { getAllByLabelText, getByLabelText, getByText, queryByText } = render(<FlowHarness />);

    await waitFor(() => expect(getByText('Baltazar')).toBeTruthy());

    await openDeck(getByLabelText, /Abrir deck Portf/i);

    await answerDeck(getByLabelText, getByText, 10, 'Responder preciso melhorar');

    await waitFor(() => expect(getByText('10 itens para trabalhar')).toBeTruthy());

    const [reviewItem] = getAllByLabelText(/Detalhes do item Meus estudos de caso/i);
    fireEvent.press(reviewItem);

    await waitFor(() => expect(getByText(/DICA COMPLETA/i)).toBeTruthy());
    expect(getByText(/Sem uma narrativa clara/i)).toBeTruthy();

    fireEvent.press(reviewItem);

    await waitFor(() => expect(queryByText(/DICA COMPLETA/i)).toBeNull());

    fireEvent.press(getByLabelText('Voltar ao inicio'));

    await waitFor(() => expect(getByText('Baltazar')).toBeTruthy());
    expect(getByText('Verificado')).toBeTruthy();
    expect(getByText('100% verificado')).toBeTruthy();

    await expect(loadMetrics()).resolves.toEqual({
      deckStarts: { portfolio: 1 },
      deckCompletions: { portfolio: 1 },
      crossDeckEngagements: 0,
    });
  });

  it('resumes an in-progress deck from the first unanswered card after tapping the header area', async () => {
    const { getByLabelText, getByTestId, getByText } = render(<FlowHarness />);

    await openDeck(getByLabelText, /Abrir deck Curr/i);

  await waitFor(() => expect(getByLabelText(/Responder ja f(i|e)z/i)).toBeTruthy());
  fireEvent.press(getByLabelText(/Responder ja f(i|e)z/i));

    await waitFor(() => expect(getByLabelText('Responder preciso melhorar')).toBeTruthy());
    fireEvent.press(getByLabelText('Responder preciso melhorar'));

    await waitFor(() => expect(getByText(/CARTÃO\s*03/)).toBeTruthy());

    await waitFor(() => expect(getByTestId('card-header-progress-tap-target')).toBeTruthy());
    fireEvent.press(getByTestId('card-header-progress-tap-target'));

    await waitFor(() => expect(getByText('2/12 verificados')).toBeTruthy());

    await openDeck(getByLabelText, /Abrir deck Curr/i);

    await waitFor(() => expect(getByLabelText('Responder ja fez')).toBeTruthy());
  });

  it('records cross-deck engagement when a completed user starts the other deck', async () => {
    const { getByLabelText, getByText } = render(<FlowHarness />);

    await openDeck(getByLabelText, /Abrir deck Portf/i);
    await answerDeck(getByLabelText, getByText, 10, /Responder ja f(i|e)z/i);

    await waitFor(() => expect(getByText(/Nenhum ponto crítico identificado/)).toBeTruthy());
    fireEvent.press(getByLabelText('Voltar ao inicio'));

    await waitFor(() => expect(getByText('Baltazar')).toBeTruthy());
    await openDeck(getByLabelText, /Abrir deck Curr/i);

    await waitFor(() => expect(getByLabelText('Responder ja fez')).toBeTruthy());

    await expect(loadMetrics()).resolves.toEqual({
      deckStarts: { portfolio: 1, curriculo: 1 },
      deckCompletions: { portfolio: 1 },
      crossDeckEngagements: 1,
    });
  });
});