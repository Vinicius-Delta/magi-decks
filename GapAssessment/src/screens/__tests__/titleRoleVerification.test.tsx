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

    const { getByTestId } = render(
      <OnboardingScreen
        navigation={navigation as never}
        route={{ key: 'Onboarding', name: 'Onboarding', params: { mode: 'first-run' } } as never}
      />
    );

    await waitFor(() => expect(getByTestId('onboarding-step-title')).toBeTruthy());

    const titleElement = getByTestId('onboarding-step-title');
    fireEvent(titleElement, 'textLayout', {
      nativeEvent: { lines: [{}, {}, {}, {}] },
    });

    await waitFor(() => {
      const updatedTitle = getByTestId('onboarding-step-title');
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

    const { getByTestId } = render(
      <OnboardingScreen
        navigation={navigation as never}
        route={{ key: 'Onboarding', name: 'Onboarding', params: { mode: 'first-run' } } as never}
      />
    );

    await waitFor(() => expect(getByTestId('onboarding-step-title')).toBeTruthy());

    const firstTitle = getByTestId('onboarding-step-title');
    expect(StyleSheet.flatten(firstTitle.props.style)).toMatchObject({
      fontSize: 28,
      lineHeight: 37,
    });

    fireEvent(firstTitle, 'textLayout', {
      nativeEvent: { lines: [{}, {}, {}, {}] },
    });

    await waitFor(() => {
      expect(StyleSheet.flatten(getByTestId('onboarding-step-title').props.style)).toMatchObject({
        fontSize: 20,
        lineHeight: 26,
      });
    });

    fireEvent(getByTestId('onboarding-step-title'), 'textLayout', {
      nativeEvent: { lines: [{}, {}, {}] },
    });

    expect(StyleSheet.flatten(getByTestId('onboarding-step-title').props.style)).toMatchObject({
      fontSize: 20,
      lineHeight: 26,
    });

    fireEvent.press(getByTestId('onboarding-primary-action'));

    await waitFor(() =>
      expect(StyleSheet.flatten(getByTestId('onboarding-step-title').props.style)).toMatchObject({
        fontSize: 28,
        lineHeight: 37,
      })
    );

  });

  it('falls back to compact affirmation title on card screen when the affirmation spans more than three lines', async () => {
    await initDeckState('portfolio');

    const navigation = {
      navigate: jest.fn(),
      replace: jest.fn(),
      goBack: jest.fn(),
      canGoBack: () => false,
    };

    const { getByTestId } = render(
      <CardScreen
        navigation={navigation as never}
        route={{ key: 'Card', name: 'Card', params: { deckId: 'portfolio' } } as never}
      />
    );

    await waitFor(() => expect(getByTestId('card-header-progress-tap-target')).toBeTruthy());
    await waitFor(() => expect(getByTestId('card-affirmation')).toBeTruthy());

    const affirmationElement = getByTestId('card-affirmation');
    fireEvent(affirmationElement, 'textLayout', {
      nativeEvent: { lines: [{}, {}, {}, {}] },
    });

    await waitFor(() => {
      const updatedAffirmation = getByTestId('card-affirmation');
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

    const { getByTestId } = render(
      <CardScreen
        navigation={navigation as never}
        route={{ key: 'Card', name: 'Card', params: { deckId: 'portfolio' } } as never}
      />
    );

    await waitFor(() => expect(getByTestId('card-header-progress-tap-target')).toBeTruthy());
    await waitFor(() => expect(getByTestId('card-affirmation')).toBeTruthy());

    expect(StyleSheet.flatten(getByTestId('card-affirmation').props.style)).toMatchObject({
      fontSize: 28,
      lineHeight: 37,
    });

    fireEvent(getByTestId('card-affirmation'), 'textLayout', {
      nativeEvent: { lines: [{}, {}, {}, {}] },
    });

    await waitFor(() => {
      expect(StyleSheet.flatten(getByTestId('card-affirmation').props.style)).toMatchObject({
        fontSize: 20,
        lineHeight: 26,
      });
    });

    fireEvent(getByTestId('card-affirmation'), 'textLayout', {
      nativeEvent: { lines: [{}, {}, {}] },
    });

    expect(StyleSheet.flatten(getByTestId('card-affirmation').props.style)).toMatchObject({
      fontSize: 20,
      lineHeight: 26,
    });

    fireEvent.press(getByTestId('card-response-needs-work'));

    await waitFor(() => expect(getByTestId('card-header-progress-tap-target').props.accessibilityValue).toEqual({ text: '02/10' }));

    expect(StyleSheet.flatten(getByTestId('card-affirmation').props.style)).toMatchObject({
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
    await waitFor(() => expect(curriculo.getByTestId('card-header-progress-tap-target')).toBeTruthy());
    const curriculoBack = StyleSheet.flatten(curriculo.getByTestId('card-stack-back-secondary').props.style);
    expect(curriculoBack.backgroundColor).toBe(withAlpha(COLORS.curriculoSurfaceMuted, 0.52));

    const portfolio = render(
      <CardScreen
        navigation={navigation as never}
        route={{ key: 'Card', name: 'Card', params: { deckId: 'portfolio' } } as never}
      />
    );
    await waitFor(() => expect(portfolio.getByTestId('card-header-progress-tap-target')).toBeTruthy());
    const portfolioBack = StyleSheet.flatten(portfolio.getByTestId('card-stack-back-secondary').props.style);
    expect(portfolioBack.backgroundColor).toBe(withAlpha(COLORS.portfolioSurfaceMuted, 0.52));

    const linkedin = render(
      <CardScreen
        navigation={navigation as never}
        route={{ key: 'Card', name: 'Card', params: { deckId: 'linkedin' } } as never}
      />
    );
    await waitFor(() => expect(linkedin.getByTestId('card-header-progress-tap-target')).toBeTruthy());
    const linkedinBack = StyleSheet.flatten(linkedin.getByTestId('card-stack-back-secondary').props.style);
    expect(linkedinBack.backgroundColor).toBe(withAlpha(COLORS.linkedinSurfaceMuted, 0.52));
  });

  it('navigates from Home into a deck and reaches Review without regression', async () => {
    await initDeckState('curriculo');

    const { getByTestId } = render(<FlowHarness />);

    await waitFor(() => expect(getByTestId('home-card-curriculo')).toBeTruthy());
    fireEvent.press(getByTestId('home-card-curriculo'));

    await waitFor(() => expect(getByTestId('card-response-needs-work')).toBeTruthy());
    for (let cardNumber = 1; cardNumber <= 12; cardNumber += 1) {
      fireEvent.press(getByTestId('card-response-needs-work'));
      if (cardNumber < 12) {
        await waitFor(() =>
          expect(getByTestId('card-header-progress-tap-target').props.accessibilityValue).toEqual({
            text: `${String(cardNumber + 1).padStart(2, '0')}/12`,
          })
        );
      }
    }

    await waitFor(() => expect(getByTestId('review-summary-title')).toBeTruthy());
  });
});
