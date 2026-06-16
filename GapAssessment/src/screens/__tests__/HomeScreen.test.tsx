import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { HomeScreen } from '../HomeScreen';
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference';
import { triggerDiagnosticHaptic } from '../../utils/diagnosticHaptics';
import { useSonicFeedback } from '../../sonicFeedback/SonicFeedbackContext';
import { triggerSonicFeedback } from '../../utils/sonicFeedback';
import { useAppSession } from '../../appSession/AppSessionContext';
import * as LocaleContextModule from '../../i18n/LocaleContext';
import { DEFAULT_LOCALE, type Locale } from '../../i18n/types';
import { translations } from '../../i18n/translations';
import * as DecksModule from '../../data/decks';
import { getDeckById } from '../../data/decks';
import { initDeckState, loadDeckState, saveResponse } from '../../storage/deckStorage';
import {
  getHomeDeckPendingCount,
  getHomeDeckRestTiltDeg,
  HOME_DECK_REST_TILT_MAX_DEG,
} from '../homeScreenMotion';

jest.mock('../../hooks/useReducedMotionPreference', () => ({
  useReducedMotionPreference: jest.fn(),
}));

jest.mock('../../utils/diagnosticHaptics', () => ({
  triggerDiagnosticHaptic: jest.fn(() => Promise.resolve()),
}));

jest.mock('../../sonicFeedback/SonicFeedbackContext', () => ({
  useSonicFeedback: jest.fn(),
}));

jest.mock('../../appSession/AppSessionContext', () => ({
  useAppSession: jest.fn(),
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

async function swipeHomeMenuLeft(
  getByTestId: (matcher: RegExp | string) => any,
  translationX = -180,
  velocityX = -900
) {
  await waitFor(() => expect(getByTestId('home-menu-panel')).toBeTruthy());
  const panel = getByTestId('home-menu-panel');

  act(() => {
    fireEvent(panel, 'gestureStart', { translationX: 0, translationY: 0, velocityX: 0 });
    fireEvent(panel, 'gestureUpdate', { translationX, translationY: 0, velocityX });
    fireEvent(panel, 'gestureEnd', { translationX, translationY: 0, velocityX });
    fireEvent(panel, 'gestureFinalize', { translationX, translationY: 0, velocityX });
  });
}

async function completeDeck(deckId: string, response: 'ja-fiz' | 'preciso-melhorar' = 'ja-fiz') {
  const deck = getDeckById(deckId);

  if (!deck) {
    throw new Error(`Expected deck "${deckId}" to exist for test setup.`);
  }

  await initDeckState(deckId);
  for (const card of deck.cards) {
    await saveResponse(deckId, card.id, response);
  }
}

async function answerDeckCards(
  deckId: string,
  count: number,
  response: 'ja-fiz' | 'preciso-melhorar' = 'ja-fiz'
) {
  const deck = getDeckById(deckId);

  if (!deck) {
    throw new Error(`Expected deck "${deckId}" to exist for test setup.`);
  }

  await initDeckState(deckId);
  for (const card of deck.cards.slice(0, count)) {
    await saveResponse(deckId, card.id, response);
  }
}

let requestUserDataResetMock: jest.Mock;

describe('HomeScreen', () => {
  beforeEach(async () => {
    jest.restoreAllMocks();
    (useReducedMotionPreference as jest.Mock).mockReturnValue(false);
    mockLocale('pt-BR');
    (triggerDiagnosticHaptic as jest.Mock).mockClear();
    (triggerSonicFeedback as jest.Mock).mockClear();
    requestUserDataResetMock = jest.fn(async () => {});
    (useAppSession as jest.Mock).mockReturnValue({
      requestUserDataReset: requestUserDataResetMock,
    });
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

  it('keeps enabling Sonic Feedback silent', async () => {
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
    expect(triggerSonicFeedback).not.toHaveBeenCalled();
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
    expect(triggerSonicFeedback).not.toHaveBeenCalled();
  });

  it('does not play a cue on language change', async () => {
    const localeMock = mockLocale('pt-BR');
    const { getByTestId } = renderHomeScreen();

    await waitFor(() => expect(getByTestId('home-menu-trigger')).toBeTruthy());
    fireEvent.press(getByTestId('home-menu-trigger'));
    await waitFor(() => expect(getByTestId('home-menu-language-action')).toBeTruthy());
    fireEvent.press(getByTestId('home-menu-language-action'));

    await waitFor(() => expect(localeMock.setLocale).toHaveBeenCalledWith('en'));
    expect(triggerSonicFeedback).not.toHaveBeenCalled();
  });

  it('opens the Home drawer from the left and keeps the action order', async () => {
    const { getByTestId, getByText, queryByTestId } = renderHomeScreen();

    await waitFor(() => expect(getByTestId('home-menu-trigger')).toBeTruthy());
    fireEvent.press(getByTestId('home-menu-trigger'));
    await waitFor(() => expect(getByTestId('home-menu-panel')).toBeTruthy());

    const panel = getByTestId('home-menu-panel');
    const flatPanelStyle = StyleSheet.flatten(panel.props.style);
    expect(flatPanelStyle.left).toBe(0);
    expect(getByTestId('home-menu-close-action')).toBeTruthy();
    expect(queryByTestId('home-menu-trigger')).toBeNull();
    expect(getByText('Sua proxima resposta certa pode vir de um ajuste claro hoje.')).toBeTruthy();

    const expectedOrder = [
      'home-menu-tutorial-action',
      'home-menu-language-action',
      'home-menu-sonic-feedback-action',
      'home-menu-erase-data-action',
    ];
    const actionOrder = panel
      .findAll((node: TestNodeWithId) => typeof node.props?.testID === 'string')
      .map((node: TestNodeWithId) => node.props?.testID as string)
      .filter(
        (testId: string, index: number, source: string[]) =>
          expectedOrder.includes(testId) && source.indexOf(testId) === index
      );

    expect(actionOrder).toEqual(expectedOrder);
  });

  it('closes the Home drawer when swiped left', async () => {
    const { getByTestId, queryByTestId } = renderHomeScreen();

    await waitFor(() => expect(getByTestId('home-menu-trigger')).toBeTruthy());
    fireEvent.press(getByTestId('home-menu-trigger'));
    await waitFor(() => expect(getByTestId('home-menu-language-action')).toBeTruthy());

    await swipeHomeMenuLeft(getByTestId);

    await waitFor(() => expect(queryByTestId('home-menu-language-action')).toBeNull());
  });

  it('shows a confirmation panel for erasing user data and lets the user cancel', async () => {
    const { getByTestId, queryByTestId } = renderHomeScreen();

    await waitFor(() => expect(getByTestId('home-menu-trigger')).toBeTruthy());
    fireEvent.press(getByTestId('home-menu-trigger'));
    await waitFor(() => expect(getByTestId('home-menu-erase-data-action')).toBeTruthy());

    fireEvent.press(getByTestId('home-menu-erase-data-action'));

    await waitFor(() => expect(getByTestId('home-menu-erase-confirmation')).toBeTruthy());
    expect(getByTestId('home-menu-erase-cancel')).toBeTruthy();
    expect(getByTestId('home-menu-erase-confirm')).toBeTruthy();

    fireEvent.press(getByTestId('home-menu-erase-cancel'));

    await waitFor(() => expect(queryByTestId('home-menu-erase-confirmation')).toBeNull());
    expect(requestUserDataResetMock).not.toHaveBeenCalled();
  });

  it('requests the app reset when the user confirms erasing user data', async () => {
    const { getByTestId } = renderHomeScreen();

    await waitFor(() => expect(getByTestId('home-menu-trigger')).toBeTruthy());
    fireEvent.press(getByTestId('home-menu-trigger'));
    await waitFor(() => expect(getByTestId('home-menu-erase-data-action')).toBeTruthy());

    fireEvent.press(getByTestId('home-menu-erase-data-action'));
    await waitFor(() => expect(getByTestId('home-menu-erase-confirmation')).toBeTruthy());

    fireEvent.press(getByTestId('home-menu-erase-confirm'));

    await waitFor(() => expect(requestUserDataResetMock).toHaveBeenCalledTimes(1));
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

  it('shows sparkle only for completed hero counters', async () => {
    await completeDeck('curriculo');

    const { getByTestId, queryByTestId } = renderHomeScreen();

    await waitFor(() => expect(getByTestId('home-card-curriculo')).toBeTruthy());
    expect(getByTestId('home-counter-sparkle-hero-curriculo')).toBeTruthy();
    expect(queryByTestId('home-counter-sparkle-hero-portfolio')).toBeNull();
  });

  it('shows sparkle for completed overflow counters', async () => {
    const baseDecks = DecksModule.getDecks('pt-BR');
    const overflowDeck = {
      id: 'overflow-demo',
      title: 'Overflow demo',
      cards: [],
    };

    jest.spyOn(DecksModule, 'getDecks').mockImplementation(() => [...baseDecks, overflowDeck]);

    const { getByTestId } = renderHomeScreen();

    await waitFor(() => expect(getByTestId('home-card-overflow-demo')).toBeTruthy());
    expect(getByTestId('home-counter-sparkle-overflow-overflow-demo')).toBeTruthy();
  });

  it('does not render the old footer rail on Home', async () => {
    await answerDeckCards('curriculo', 1, 'preciso-melhorar');
    await answerDeckCards('portfolio', 1, 'ja-fiz');
    await completeDeck('linkedin');

    const { getByTestId, queryByTestId } = renderHomeScreen();

    await waitFor(() => expect(getByTestId('home-card-curriculo')).toBeTruthy());
    expect(queryByTestId('home-progress-rail-footer')).toBeNull();
  });

  it('renders completed sparkle in reduced motion without relying on animation loop timing', async () => {
    (useReducedMotionPreference as jest.Mock).mockReturnValue(true);
    await completeDeck('curriculo');

    const { getByTestId } = renderHomeScreen();

    await waitFor(() => expect(getByTestId('home-card-curriculo')).toBeTruthy());
    expect(getByTestId('home-counter-sparkle-hero-curriculo')).toBeTruthy();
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

  it('shows completed-diagnosis helper only after all decks are completed', async () => {
    await completeDeck('curriculo');
    await completeDeck('portfolio');

    const { getByTestId, queryByTestId, unmount } = renderHomeScreen();

    await waitFor(() => expect(getByTestId('home-card-curriculo')).toBeTruthy());
    expect(queryByTestId('home-completed-diagnosis-helper')).toBeNull();
    unmount();

    await completeDeck('linkedin');

    const afterAllCompleted = renderHomeScreen();

    await waitFor(() => expect(afterAllCompleted.getByTestId('home-completed-diagnosis-helper')).toBeTruthy());
  });

  it('shows actionable completed-helper copy when any answer is still needs-work', async () => {
    await completeDeck('curriculo', 'preciso-melhorar');
    await completeDeck('portfolio', 'ja-fiz');
    await completeDeck('linkedin', 'ja-fiz');

    const { getByTestId, getByText } = renderHomeScreen();

    await waitFor(() => expect(getByTestId('home-completed-diagnosis-helper')).toBeTruthy());
    expect(getByText('Agora transforme os pontos críticos em ação.')).toBeTruthy();
    expect(getByText(translations['pt-BR']['home.completedHelper.actionable.body'])).toBeTruthy();
  });

  it('shows calm completed-helper copy when no needs-work answers remain', async () => {
    await completeDeck('curriculo', 'ja-fiz');
    await completeDeck('portfolio', 'ja-fiz');
    await completeDeck('linkedin', 'ja-fiz');

    const { getByTestId, getByText } = renderHomeScreen();

    await waitFor(() => expect(getByTestId('home-completed-diagnosis-helper')).toBeTruthy());
    expect(getByText('Tudo certo por enquanto.')).toBeTruthy();
    expect(getByText(translations['pt-BR']['home.completedHelper.calm.body'])).toBeTruthy();
  });

  it('opens Focus Lens when tapping the completed-diagnosis helper', async () => {
    await completeDeck('curriculo', 'preciso-melhorar');
    await completeDeck('portfolio', 'ja-fiz');
    await completeDeck('linkedin', 'ja-fiz');

    const { getByTestId, navigation } = renderHomeScreen();

    await waitFor(() => expect(getByTestId('home-completed-diagnosis-helper')).toBeTruthy());
    fireEvent.press(getByTestId('home-completed-diagnosis-helper'));

    expect(navigation.navigate).toHaveBeenCalledWith('FocusLens');
  });

  describe('home deck resting tilt', () => {
    it('uses maximum tilt on untouched hero decks', async () => {
      const curriculo = getDeckById('curriculo');
      const portfolio = getDeckById('portfolio');

      if (!curriculo || !portfolio) {
        throw new Error('Expected default hero decks for resting tilt test.');
      }

      const { getByTestId } = renderHomeScreen();

      await waitFor(() => expect(getByTestId('home-card-curriculo')).toBeTruthy());

      expect(
        getHomeDeckRestTiltDeg({
          pendingCount: getHomeDeckPendingCount([], curriculo.cards.length),
          totalCount: curriculo.cards.length,
          catalogIndex: 0,
        })
      ).toBeCloseTo(HOME_DECK_REST_TILT_MAX_DEG);
      expect(
        getHomeDeckRestTiltDeg({
          pendingCount: getHomeDeckPendingCount([], portfolio.cards.length),
          totalCount: portfolio.cards.length,
          catalogIndex: 1,
        })
      ).toBeCloseTo(-HOME_DECK_REST_TILT_MAX_DEG);
    });

    it('reduces tilt after partial ja-fiz progress', async () => {
      const portfolio = getDeckById('portfolio');

      if (!portfolio) {
        throw new Error('Expected portfolio deck for resting tilt test.');
      }

      await answerDeckCards('portfolio', 1, 'ja-fiz');
      const state = await loadDeckState('portfolio');
      const answers = Object.values(state?.answers ?? {});
      const pendingCount = getHomeDeckPendingCount(answers, portfolio.cards.length);

      expect(
        getHomeDeckRestTiltDeg({
          pendingCount,
          totalCount: portfolio.cards.length,
          catalogIndex: 1,
        })
      ).toBeCloseTo(-HOME_DECK_REST_TILT_MAX_DEG * (pendingCount / portfolio.cards.length));
    });

    it('flattens tilt when every card is ja-fiz', async () => {
      const portfolio = getDeckById('portfolio');

      if (!portfolio) {
        throw new Error('Expected portfolio deck for resting tilt test.');
      }

      await completeDeck('portfolio', 'ja-fiz');
      const state = await loadDeckState('portfolio');
      const answers = Object.values(state?.answers ?? {});

      expect(getHomeDeckPendingCount(answers, portfolio.cards.length)).toBe(0);
      expect(
        getHomeDeckRestTiltDeg({
          pendingCount: 0,
          totalCount: portfolio.cards.length,
          catalogIndex: 1,
        })
      ).toBe(0);
    });
  });
});
type TestNodeWithId = {
  props?: {
    testID?: unknown;
  };
};
