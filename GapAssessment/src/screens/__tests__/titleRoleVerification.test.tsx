import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { OnboardingScreen } from '../OnboardingScreen';
import { CardScreen } from '../CardScreen';
import { HomeScreen } from '../HomeScreen';
import { ReviewScreen } from '../ReviewScreen';
import { initDeckState } from '../../storage/deckStorage';
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference';
import { COLORS, withAlpha } from '../../theme/tokens';

jest.mock('../../hooks/useReducedMotionPreference', () => ({
  useReducedMotionPreference: jest.fn(),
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
    navigate: (name: TestRoute['name'], params?: { deckId: string } | { entry?: 'onboarding-first-run' }) =>
      setNamedRoute(name, params),
    replace: (name: TestRoute['name'], params?: { deckId: string } | { entry?: 'onboarding-first-run' }) =>
      setNamedRoute(name, params),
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

describe('shared title role verification', () => {
  beforeEach(async () => {
    jest.restoreAllMocks();
    (useReducedMotionPreference as jest.Mock).mockReturnValue(true);
    await AsyncStorage.clear();
  });

  it('falls back to compact prompt title on onboarding when the title spans more than three lines', async () => {
    const navigation = {
      replace: jest.fn(),
      goBack: jest.fn(),
      navigate: jest.fn(),
      canGoBack: () => false,
    };

    const { getByText } = render(
      <OnboardingScreen
        navigation={navigation as never}
        route={{ key: 'Onboarding', name: 'Onboarding', params: { mode: 'first-run' } } as never}
      />
    );

    const titleText = 'Vamos descobrir o que enfraquece sua candidatura antes do próximo envio';
    await waitFor(() => expect(getByText(titleText)).toBeTruthy());

    const titleElement = getByText(titleText);
    fireEvent(titleElement, 'textLayout', {
      nativeEvent: { lines: [{}, {}, {}, {}] },
    });

    await waitFor(() => {
      const updatedTitle = getByText(titleText);
      expect(StyleSheet.flatten(updatedTitle.props.style)).toMatchObject({
        fontSize: 20,
        lineHeight: 26,
      });
    });
  });

  it('keeps onboarding title compact after overflow until the step changes', async () => {
    const navigation = {
      replace: jest.fn(),
      goBack: jest.fn(),
      navigate: jest.fn(),
      canGoBack: () => false,
    };

    const { getByText } = render(
      <OnboardingScreen
        navigation={navigation as never}
        route={{ key: 'Onboarding', name: 'Onboarding', params: { mode: 'first-run' } } as never}
      />
    );

    const firstTitleMatcher = /Vamos descobrir o que enfraquece sua candidatura antes do pr.+ximo envio/;
    await waitFor(() => expect(getByText(firstTitleMatcher)).toBeTruthy());

    const firstTitle = getByText(firstTitleMatcher);
    expect(StyleSheet.flatten(firstTitle.props.style)).toMatchObject({
      fontSize: 28,
      lineHeight: 37,
    });

    fireEvent(firstTitle, 'textLayout', {
      nativeEvent: { lines: [{}, {}, {}, {}] },
    });

    await waitFor(() => {
      expect(StyleSheet.flatten(getByText(firstTitleMatcher).props.style)).toMatchObject({
        fontSize: 20,
        lineHeight: 26,
      });
    });

    fireEvent(getByText(firstTitleMatcher), 'textLayout', {
      nativeEvent: { lines: [{}, {}, {}] },
    });

    expect(StyleSheet.flatten(getByText(firstTitleMatcher).props.style)).toMatchObject({
      fontSize: 20,
      lineHeight: 26,
    });

    fireEvent.press(getByText(/Pr.+ximo/));

    const secondTitleMatcher = /Agora, responda como algu.+m que est.+ avaliando sua candidatura/;
    await waitFor(() => expect(getByText(secondTitleMatcher)).toBeTruthy());

    expect(StyleSheet.flatten(getByText(secondTitleMatcher).props.style)).toMatchObject({
      fontSize: 28,
      lineHeight: 37,
    });
  });

  it('falls back to compact affirmation title on card screen when the affirmation spans more than three lines', async () => {
    await initDeckState('portfolio');

    const navigation = {
      navigate: jest.fn(),
      replace: jest.fn(),
      goBack: jest.fn(),
      canGoBack: () => false,
    };

    const { getByText, getByLabelText } = render(
      <CardScreen
        navigation={navigation as never}
        route={{ key: 'Card', name: 'Card', params: { deckId: 'portfolio' } } as never}
      />
    );

    await waitFor(() => expect(getByLabelText(/Progresso do deck:/)).toBeTruthy());
    const affirmationText = 'Meus cases têm narrativa clara e objetiva';
    await waitFor(() => expect(getByText(affirmationText)).toBeTruthy());

    const affirmationElement = getByText(affirmationText);
    fireEvent(affirmationElement, 'textLayout', {
      nativeEvent: { lines: [{}, {}, {}, {}] },
    });

    await waitFor(() => {
      const updatedAffirmation = getByText(affirmationText);
      expect(StyleSheet.flatten(updatedAffirmation.props.style)).toMatchObject({
        fontSize: 20,
        lineHeight: 26,
      });
    });
  });

  it('keeps card affirmation compact after overflow until the card changes', async () => {
    await initDeckState('portfolio');

    const navigation = {
      navigate: jest.fn(),
      replace: jest.fn(),
      goBack: jest.fn(),
      canGoBack: () => false,
    };

    const { getByText, getByLabelText } = render(
      <CardScreen
        navigation={navigation as never}
        route={{ key: 'Card', name: 'Card', params: { deckId: 'portfolio' } } as never}
      />
    );

    await waitFor(() => expect(getByLabelText(/Progresso do deck:/)).toBeTruthy());
    const firstAffirmationMatcher = /Meus cases t.+m narrativa clara e objetiva/;
    await waitFor(() => expect(getByText(firstAffirmationMatcher)).toBeTruthy());

    expect(StyleSheet.flatten(getByText(firstAffirmationMatcher).props.style)).toMatchObject({
      fontSize: 28,
      lineHeight: 37,
    });

    fireEvent(getByText(firstAffirmationMatcher), 'textLayout', {
      nativeEvent: { lines: [{}, {}, {}, {}] },
    });

    await waitFor(() => {
      expect(StyleSheet.flatten(getByText(firstAffirmationMatcher).props.style)).toMatchObject({
        fontSize: 20,
        lineHeight: 26,
      });
    });

    fireEvent(getByText(firstAffirmationMatcher), 'textLayout', {
      nativeEvent: { lines: [{}, {}, {}] },
    });

    expect(StyleSheet.flatten(getByText(firstAffirmationMatcher).props.style)).toMatchObject({
      fontSize: 20,
      lineHeight: 26,
    });

    fireEvent.press(getByLabelText(/Responder precisa melhorar/i));

    const secondAffirmationMatcher = /Cada case come.+a com o problema definido/;
    await waitFor(() => expect(getByText(secondAffirmationMatcher)).toBeTruthy());

    expect(StyleSheet.flatten(getByText(secondAffirmationMatcher).props.style)).toMatchObject({
      fontSize: 28,
      lineHeight: 37,
    });
  });

  it('applies softened deck-specific stack colors on CardScreen', async () => {
    await initDeckState('curriculo');
    await initDeckState('portfolio');
    await initDeckState('linkedin');

    const navigation = {
      navigate: jest.fn(),
      replace: jest.fn(),
      goBack: jest.fn(),
      canGoBack: () => false,
    };

    const curriculo = render(
      <CardScreen
        navigation={navigation as never}
        route={{ key: 'Card', name: 'Card', params: { deckId: 'curriculo' } } as never}
      />
    );
    await waitFor(() => expect(curriculo.getByLabelText(/Progresso do deck:/)).toBeTruthy());
    const curriculoBack = StyleSheet.flatten(curriculo.getByTestId('card-stack-back-secondary').props.style);
    expect(curriculoBack.backgroundColor).toBe(withAlpha(COLORS.curriculoSurfaceMuted, 0.52));

    const portfolio = render(
      <CardScreen
        navigation={navigation as never}
        route={{ key: 'Card', name: 'Card', params: { deckId: 'portfolio' } } as never}
      />
    );
    await waitFor(() => expect(portfolio.getByLabelText(/Progresso do deck:/)).toBeTruthy());
    const portfolioBack = StyleSheet.flatten(portfolio.getByTestId('card-stack-back-secondary').props.style);
    expect(portfolioBack.backgroundColor).toBe(withAlpha(COLORS.portfolioSurfaceMuted, 0.52));

    const linkedin = render(
      <CardScreen
        navigation={navigation as never}
        route={{ key: 'Card', name: 'Card', params: { deckId: 'linkedin' } } as never}
      />
    );
    await waitFor(() => expect(linkedin.getByLabelText(/Progresso do deck:/)).toBeTruthy());
    const linkedinBack = StyleSheet.flatten(linkedin.getByTestId('card-stack-back-secondary').props.style);
    expect(linkedinBack.backgroundColor).toBe(withAlpha(COLORS.linkedinSurfaceMuted, 0.52));
  });

  it('navigates from Home into a deck and reaches Review without regression', async () => {
    await initDeckState('curriculo');

    const { getByTestId, getByLabelText, getByText } = render(<FlowHarness />);

    await waitFor(() => expect(getByText('Decks de diagnóstico')).toBeTruthy());
    fireEvent.press(getByTestId('home-card-curriculo'));

    await waitFor(() => expect(getByLabelText(/Responder precisa melhorar/i)).toBeTruthy());
    for (let cardNumber = 1; cardNumber <= 12; cardNumber += 1) {
      fireEvent.press(getByLabelText(/Responder precisa melhorar/i));
      if (cardNumber < 12) {
        await waitFor(() =>
          expect(getByLabelText(new RegExp(`^Progresso do deck: 0*${cardNumber + 1}/`))).toBeTruthy()
        );
      }
    }

    await waitFor(() => expect(getByText(/Revise estes 12 pontos/i)).toBeTruthy());
  });
});
