import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { Animated } from 'react-native';

import { HomeScreen } from '../HomeScreen';
import { CardScreen } from '../CardScreen';
import { ReviewScreen } from '../ReviewScreen';
import { loadMetrics } from '../../storage/metricsStorage';

type TestRoute =
  | { name: 'Home' }
  | { name: 'Card'; params: { deckId: string } }
  | { name: 'Review'; params: { deckId: string } };

function FlowHarness() {
  const [route, setRoute] = React.useState<TestRoute>({ name: 'Home' });

  const setNamedRoute = (name: string, params?: { deckId: string }) => {
    if (name === 'Card' || name === 'Review') {
      setRoute({ name, params: params! });
      return;
    }

    setRoute({ name: 'Home' });
  };

  const navigation = {
    navigate: (name: string, params?: { deckId: string }) => setNamedRoute(name, params),
    replace: (name: string, params?: { deckId: string }) => setNamedRoute(name, params),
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
    responseLabel: string
  ) {
    for (let cardNumber = 1; cardNumber <= totalCards; cardNumber += 1) {
      await waitFor(() => expect(getByText(new RegExp(`Card ${cardNumber} de ${totalCards}`))).toBeTruthy());
      fireEvent.press(getByLabelText(responseLabel));
    }
  }

  beforeEach(async () => {
    jest.restoreAllMocks();
    jest.spyOn(Animated, 'timing').mockImplementation(((value, config) => ({
      start: (callback?: (result: { finished: boolean }) => void) => {
        value.setValue(config.toValue as number);
        callback?.({ finished: true });
      },
      stop: jest.fn(),
      reset: jest.fn(),
    })) as typeof Animated.timing);
    await AsyncStorage.clear();
  });

  it('completes a deck, expands review details, and returns home with updated progress', async () => {
    const { getAllByLabelText, getByLabelText, getByText, queryByText } = render(<FlowHarness />);

    await openDeck(getByLabelText, /Abrir deck Portf/i);

    await answerDeck(getByLabelText, getByText, 10, 'Responder preciso melhorar');

    await waitFor(() => expect(getByText('Itens para melhorar')).toBeTruthy());
    expect(getByText('10 itens para trabalhar')).toBeTruthy();

    const [reviewItem] = getAllByLabelText(/Detalhes do item Meus estudos de caso/i);
    fireEvent.press(reviewItem);

    await waitFor(() => expect(getByText(/Dica completa/)).toBeTruthy());
    expect(getByText(/Sem uma narrativa clara/i)).toBeTruthy();

    fireEvent.press(reviewItem);

    await waitFor(() => expect(queryByText(/Dica completa/)).toBeNull());

    fireEvent.press(getByLabelText('Voltar ao inicio'));

    await waitFor(() => expect(getByText('Gap Assessment')).toBeTruthy());
    expect(getByText('100% verificado ✅')).toBeTruthy();

    await expect(loadMetrics()).resolves.toEqual({
      deckStarts: { portfolio: 1 },
      deckCompletions: { portfolio: 1 },
      crossDeckEngagements: 0,
    });
  });

  it('resumes an in-progress deck from the first unanswered card', async () => {
    const { getByLabelText, getByText } = render(<FlowHarness />);

    await openDeck(getByLabelText, /Abrir deck Curr/i);

    await waitFor(() => expect(getByText(/Card 1 de 12/)).toBeTruthy());
    fireEvent.press(getByLabelText('Responder ja fiz'));

    await waitFor(() => expect(getByText(/Card 2 de 12/)).toBeTruthy());
    fireEvent.press(getByLabelText('Responder preciso melhorar'));

    await waitFor(() => expect(getByText(/Card 3 de 12/)).toBeTruthy());
    fireEvent.press(getByLabelText('Voltar para a tela inicial'));

    await waitFor(() => expect(getByText('2/12 verificados')).toBeTruthy());

    await openDeck(getByLabelText, /Abrir deck Curr/i);

    await waitFor(() => expect(getByText(/Card 3 de 12/)).toBeTruthy());
  });

  it('records cross-deck engagement when a completed user starts the other deck', async () => {
    const { getByLabelText, getByText } = render(<FlowHarness />);

    await openDeck(getByLabelText, /Abrir deck Portf/i);
    await answerDeck(getByLabelText, getByText, 10, 'Responder ja fiz');

    await waitFor(() => expect(getByText('Nenhum item para revisar')).toBeTruthy());
    fireEvent.press(getByLabelText('Voltar ao inicio'));

    await waitFor(() => expect(getByText('Gap Assessment')).toBeTruthy());
    await openDeck(getByLabelText, /Abrir deck Curr/i);

    await waitFor(() => expect(getByText(/Card 1 de 12/)).toBeTruthy());

    await expect(loadMetrics()).resolves.toEqual({
      deckStarts: { portfolio: 1, curriculo: 1 },
      deckCompletions: { portfolio: 1 },
      crossDeckEngagements: 1,
    });
  });
});