import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { HomeScreen } from '../HomeScreen';
import { ImprovementCollectionScreen } from '../ImprovementCollectionScreen';
import { CardScreen } from '../CardScreen';
import { ReviewScreen } from '../ReviewScreen';
import { getDeckById } from '../../data/decks';
import * as LocaleContextModule from '../../i18n/LocaleContext';
import { DEFAULT_LOCALE, type Locale } from '../../i18n/types';
import { translations } from '../../i18n/translations';
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference';
import { initDeckState, markDeckCompleted, saveResponse } from '../../storage/deckStorage';
import { SPACING } from '../../theme/tokens';

jest.mock('../../hooks/useReducedMotionPreference', () => ({
  useReducedMotionPreference: jest.fn(),
}));

type TestRoute =
  | { name: 'Home'; params?: { entry?: 'onboarding-first-run' } }
  | { name: 'ImprovementCollection' }
  | { name: 'Card'; params: { deckId: string } }
  | { name: 'Review'; params: { deckId: string } };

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

function getOverlayStyle(getByTestId: (testID: string) => any) {
  return StyleSheet.flatten(getByTestId('global-navigation-overlay').props.style);
}

function FlowHarness() {
  const [route, setRoute] = React.useState<TestRoute>({ name: 'Home' });

  const setNamedRoute = (
    name: TestRoute['name'],
    params?: { entry?: 'onboarding-first-run' } | { deckId: string }
  ) => {
    if (name === 'ImprovementCollection') {
      setRoute({ name: 'ImprovementCollection' });
      return;
    }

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
    navigate: (name: TestRoute['name'], params?: { entry?: 'onboarding-first-run' } | { deckId: string }) =>
      setNamedRoute(name, params),
    replace: (name: TestRoute['name'], params?: { entry?: 'onboarding-first-run' } | { deckId: string }) =>
      setNamedRoute(name, params),
    goBack: () => setRoute({ name: 'Home' }),
    canGoBack: () => route.name !== 'Home',
  };

  if (route.name === 'ImprovementCollection') {
    return (
      <ImprovementCollectionScreen
        navigation={navigation as never}
        route={{ key: 'ImprovementCollection', name: 'ImprovementCollection' } as never}
      />
    );
  }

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

describe('global navigation', () => {
  beforeEach(async () => {
    jest.restoreAllMocks();
    (useReducedMotionPreference as jest.Mock).mockReturnValue(true);
    mockLocale('pt-BR');
    await AsyncStorage.clear();
  });

  it('shows localized Portuguese labels on Home and keeps Improve visible without a badge', async () => {
    const { getByTestId, getByText, queryByTestId } = render(<FlowHarness />);

    await waitFor(() => expect(getByTestId('home-card-curriculo')).toBeTruthy());
    expect(getByTestId('global-navigation')).toBeTruthy();
    expect(getOverlayStyle(getByTestId)).toMatchObject({
      position: 'absolute',
      left: 0,
      right: 0,
      alignItems: 'center',
      bottom: SPACING.lg,
    });
    expect(getByText(translations['pt-BR']['globalNav.deckCatalog'])).toBeTruthy();
    expect(getByText(translations['pt-BR']['globalNav.improve'])).toBeTruthy();
    expect(queryByTestId('global-navigation-improve-badge')).toBeNull();
  });

  it('shows localized English labels on Home', async () => {
    mockLocale('en');

    const { getByTestId, getByText } = render(<FlowHarness />);

    await waitFor(() => expect(getByTestId('home-card-curriculo')).toBeTruthy());
    expect(getByText('Diagnostic')).toBeTruthy();
    expect(getByText('Improve')).toBeTruthy();
  });

  it('opens the Improvement Collection from Home and keeps global navigation visible', async () => {
    await initDeckState('curriculo');
    await saveResponse('curriculo', 'curriculo-1', 'preciso-melhorar');

    const { getByTestId } = render(<FlowHarness />);

    await waitFor(() => expect(getByTestId('home-card-curriculo')).toBeTruthy());
    fireEvent.press(getByTestId('global-navigation-improve'));

    await waitFor(() => expect(getByTestId('improvement-collection-screen')).toBeTruthy());
    expect(getByTestId('global-navigation')).toBeTruthy();
    expect(getOverlayStyle(getByTestId)).toMatchObject({
      position: 'absolute',
      left: 0,
      right: 0,
      alignItems: 'center',
      bottom: SPACING.lg,
    });
    expect(getByTestId('global-navigation-home')).toBeTruthy();
    expect(getByTestId('global-navigation-improve')).toBeTruthy();
  });

  it('returns to Home from the Improvement Collection through the floating navigation', async () => {
    await initDeckState('curriculo');
    await saveResponse('curriculo', 'curriculo-1', 'preciso-melhorar');

    const { getByTestId } = render(<FlowHarness />);

    await waitFor(() => expect(getByTestId('home-card-curriculo')).toBeTruthy());
    fireEvent.press(getByTestId('global-navigation-improve'));

    await waitFor(() => expect(getByTestId('improvement-collection-screen')).toBeTruthy());
    fireEvent.press(getByTestId('global-navigation-home'));

    await waitFor(() => expect(getByTestId('home-card-curriculo')).toBeTruthy());
  });

  it('keeps Home active and shows a localized unlock toast when Improve is tapped before any answer is saved', async () => {
    const { getByTestId, getByText, queryByTestId } = render(<FlowHarness />);

    await waitFor(() => expect(getByTestId('home-card-curriculo')).toBeTruthy());
    fireEvent.press(getByTestId('global-navigation-improve'));

    await waitFor(() => expect(getByTestId('home-improvement-blocked-toast')).toBeTruthy());
    expect(getByText(translations['pt-BR']['improvement.unlockToast'])).toBeTruthy();
    expect(getByTestId('home-card-curriculo')).toBeTruthy();
    expect(queryByTestId('improvement-collection-screen')).toBeNull();
  });

  it('does not render global navigation on the Card screen', async () => {
    await initDeckState('curriculo');

    const navigation = {
      navigate: jest.fn(),
      replace: jest.fn(),
      goBack: jest.fn(),
      canGoBack: () => false,
    };

    const { getByTestId, queryByTestId } = render(
      <CardScreen
        navigation={navigation as never}
        route={{ key: 'Card', name: 'Card', params: { deckId: 'curriculo' } } as never}
      />
    );

    await waitFor(() => expect(getByTestId('card-header-progress-tap-target')).toBeTruthy());
    expect(queryByTestId('global-navigation')).toBeNull();
    expect(queryByTestId('global-navigation-overlay')).toBeNull();
  });

  it('does not render global navigation on the Review screen', async () => {
    const deck = getDeckById('portfolio');

    if (!deck) {
      throw new Error('Expected portfolio deck to exist for review test setup.');
    }

    await initDeckState('portfolio');
    for (const card of deck.cards) {
      await saveResponse('portfolio', card.id, 'preciso-melhorar');
    }
    await markDeckCompleted('portfolio');

    const navigation = {
      navigate: jest.fn(),
      replace: jest.fn(),
      goBack: jest.fn(),
      canGoBack: () => true,
    };

    const { getByTestId, queryByTestId } = render(
      <ReviewScreen
        navigation={navigation as never}
        route={{ key: 'Review', name: 'Review', params: { deckId: 'portfolio' } } as never}
      />
    );

    await waitFor(() => expect(getByTestId('review-summary-title')).toBeTruthy());
    expect(queryByTestId('global-navigation')).toBeNull();
    expect(queryByTestId('global-navigation-overlay')).toBeNull();
  });
});
