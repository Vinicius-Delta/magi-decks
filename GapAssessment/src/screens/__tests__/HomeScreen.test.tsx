import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { HomeScreen } from '../HomeScreen';
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference';
import { triggerDiagnosticHaptic } from '../../utils/diagnosticHaptics';
import { useSonicFeedback } from '../../sonicFeedback/SonicFeedbackContext';
import { triggerSonicFeedback } from '../../utils/sonicFeedback';
import * as LocaleContextModule from '../../i18n/LocaleContext';
import { DEFAULT_LOCALE, type Locale } from '../../i18n/types';
import { translations } from '../../i18n/translations';
import { getDeckById } from '../../data/decks';
import { initDeckState, loadDeckState, saveResponse } from '../../storage/deckStorage';

jest.mock('../../hooks/useReducedMotionPreference', () => ({
  useReducedMotionPreference: jest.fn(),
}));

jest.mock('../../utils/diagnosticHaptics', () => ({
  triggerDiagnosticHaptic: jest.fn(() => Promise.resolve()),
}));

jest.mock('../../sonicFeedback/SonicFeedbackContext', () => ({
  useSonicFeedback: jest.fn(),
}));

jest.mock('../../utils/sonicFeedback', () => ({
  triggerSonicFeedback: jest.fn(),
}));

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
  return value;
}

function renderHomeScreen(params?: { entry?: 'onboarding-first-run'; reminderToast?: { message: string } }) {
  const navigation = {
    navigate: jest.fn(),
    replace: jest.fn(),
    setParams: jest.fn(),
    goBack: jest.fn(),
    canGoBack: () => false,
  };

  const screen = render(
    <HomeScreen
      navigation={navigation as never}
      route={{ key: 'Home', name: 'Home', params } as never}
    />
  );

  return {
    ...screen,
    navigation,
  };
}

async function swipeHomeDeckRight(
  getByTestId: (matcher: RegExp | string) => any,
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
  getByTestId: (matcher: RegExp | string) => any,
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

describe('HomeScreen', () => {
  beforeEach(async () => {
    jest.restoreAllMocks();
    (useReducedMotionPreference as jest.Mock).mockReturnValue(false);
    mockLocale('pt-BR');
    (triggerDiagnosticHaptic as jest.Mock).mockClear();
    (triggerSonicFeedback as jest.Mock).mockClear();
    (useSonicFeedback as jest.Mock).mockReturnValue({
      isEnabled: true,
      isReady: true,
      setEnabled: jest.fn(async () => true),
    });
    await AsyncStorage.clear();
  });

  it('fires a deck-start haptic after committed deck entry', async () => {
    const { getByTestId, navigation } = renderHomeScreen();

    await waitFor(() => expect(getByTestId('home-card-portfolio')).toBeTruthy());
    fireEvent.press(getByTestId('home-card-portfolio'));

    await waitFor(() => expect(triggerDiagnosticHaptic).toHaveBeenCalledWith('deck-start'));
    await waitFor(() => expect(triggerSonicFeedback).toHaveBeenCalledWith('deck-start'));
    expect(navigation.navigate).toHaveBeenCalledWith('Card', { deckId: 'portfolio' });
  });

  it('plays sound-on only when Sonic Feedback is enabled from the menu', async () => {
    const setEnabled = jest.fn(async () => true);
    (useSonicFeedback as jest.Mock).mockReturnValue({
      isEnabled: false,
      isReady: true,
      setEnabled,
    });
    const { getByTestId } = renderHomeScreen();

    await waitFor(() => expect(getByTestId('home-menu-trigger')).toBeTruthy());
    fireEvent.press(getByTestId('home-menu-trigger'));
    await waitFor(() => expect(getByTestId('home-menu-sonic-feedback-action')).toBeTruthy());
    fireEvent.press(getByTestId('home-menu-sonic-feedback-action'));

    await waitFor(() => expect(setEnabled).toHaveBeenCalledWith(true));
    await waitFor(() => expect(triggerSonicFeedback).toHaveBeenCalledWith('sound-on'));
  });

  it('keeps disabling Sonic Feedback silent', async () => {
    const setEnabled = jest.fn(async () => true);
    (useSonicFeedback as jest.Mock).mockReturnValue({
      isEnabled: true,
      isReady: true,
      setEnabled,
    });
    const { getByTestId } = renderHomeScreen();

    await waitFor(() => expect(getByTestId('home-menu-trigger')).toBeTruthy());
    fireEvent.press(getByTestId('home-menu-trigger'));
    await waitFor(() => expect(getByTestId('home-menu-sonic-feedback-action')).toBeTruthy());
    (triggerSonicFeedback as jest.Mock).mockClear();

    fireEvent.press(getByTestId('home-menu-sonic-feedback-action'));

    await waitFor(() => expect(setEnabled).toHaveBeenCalledWith(false));
    expect(triggerSonicFeedback).not.toHaveBeenCalledWith('sound-on');
  });

  it('does not play a cue on language change', async () => {
    const localeMock = mockLocale('pt-BR');
    const { getByTestId } = renderHomeScreen();

    await waitFor(() => expect(getByTestId('home-menu-trigger')).toBeTruthy());
    fireEvent.press(getByTestId('home-menu-trigger'));
    await waitFor(() => expect(getByTestId('home-menu-language-action')).toBeTruthy());
    fireEvent.press(getByTestId('home-menu-language-action'));

    await waitFor(() => expect(localeMock.setLocale).toHaveBeenCalledWith('en'));
    expect(triggerSonicFeedback).not.toHaveBeenCalledWith('switch-tick');
  });

  it('does not fire haptics for a cancelled home-card drag', async () => {
    const { getByTestId, navigation } = renderHomeScreen();

    const card = await dragHomeDeck(getByTestId, 'portfolio', 24);

    act(() => {
      fireEvent(card, 'gestureEnd', { translationX: 24, translationY: 0 });
      fireEvent(card, 'gestureFinalize', { translationX: 24, translationY: 0 });
    });

    await waitFor(() => expect(getByTestId('home-card-portfolio')).toBeTruthy());
    expect(triggerDiagnosticHaptic).not.toHaveBeenCalled();
    expect(navigation.navigate).not.toHaveBeenCalled();
  });

  it('starts an untouched deck when the user right-swipes the home card', async () => {
    const { getByTestId, navigation } = renderHomeScreen();

    await swipeHomeDeckRight(getByTestId, 'portfolio');

    await waitFor(() => expect(navigation.navigate).toHaveBeenCalledWith('Card', { deckId: 'portfolio' }));
    await expect(loadDeckState('portfolio')).resolves.toMatchObject({
      deckId: 'portfolio',
      startedAt: expect.any(Number),
    });
  });

  it('shows live swipe feedback while dragging a home card and still opens the deck on release', async () => {
    const { getByTestId, navigation } = renderHomeScreen();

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

    await waitFor(() => expect(navigation.navigate).toHaveBeenCalledWith('Card', { deckId: 'portfolio' }));
  });

  it('resumes an in-progress deck from the next unanswered card when the home card is right-swiped', async () => {
    const deck = getDeckById('curriculo');

    if (!deck) {
      throw new Error('Expected curriculo deck to exist for test setup.');
    }

    await initDeckState('curriculo');
    await saveResponse('curriculo', deck.cards[0].id, 'ja-fiz');

    const { getByTestId, navigation } = renderHomeScreen();

    await swipeHomeDeckRight(getByTestId, 'curriculo');

    await waitFor(() => expect(navigation.navigate).toHaveBeenCalledWith('Card', { deckId: 'curriculo' }));
    await expect(loadDeckState('curriculo')).resolves.toMatchObject({
      answers: {
        [deck.cards[0].id]: expect.objectContaining({ response: 'ja-fiz' }),
      },
    });
  });

  it('renders and consumes one-shot reminder success toast from route params', async () => {
    const reminderMessage = 'Focus reminder set for 3:30 PM';
    const { getByTestId, getByText, navigation } = renderHomeScreen({
      reminderToast: {
        message: reminderMessage,
      },
    });

    await waitFor(() => expect(getByTestId('home-card-curriculo')).toBeTruthy());
    expect(getByTestId('home-reminder-success-toast')).toBeTruthy();
    expect(getByText(reminderMessage)).toBeTruthy();
    expect(navigation.setParams).toHaveBeenCalledWith({ reminderToast: undefined });
  });
});
