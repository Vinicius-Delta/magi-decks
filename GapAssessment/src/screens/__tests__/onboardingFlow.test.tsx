import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { OnboardingScreen } from '../OnboardingScreen';
import { HomeScreen } from '../HomeScreen';
import { hasSeenOnboarding } from '../../storage/onboardingStorage';
import { initDeckState, saveResponse } from '../../storage/deckStorage';
import { COLORS } from '../../theme/tokens';
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference';
import { useSonicFeedback } from '../../sonicFeedback/SonicFeedbackContext';
import { triggerSonicFeedback } from '../../utils/sonicFeedback';
import { useAppSession } from '../../appSession/AppSessionContext';

jest.mock('../../hooks/useReducedMotionPreference', () => ({
  useReducedMotionPreference: jest.fn(),
}));

jest.mock('../../utils/sonicFeedback', () => ({
  triggerSonicFeedback: jest.fn(),
}));

jest.mock('../../sonicFeedback/SonicFeedbackContext', () => ({
  useSonicFeedback: jest.fn(),
}));

jest.mock('../../appSession/AppSessionContext', () => ({
  useAppSession: jest.fn(),
}));

describe('onboarding flow conformance', () => {
  beforeEach(async () => {
    jest.restoreAllMocks();
    (useReducedMotionPreference as jest.Mock).mockReturnValue(true);
    (useSonicFeedback as jest.Mock).mockReturnValue({
      isEnabled: true,
      isReady: true,
      setEnabled: jest.fn(async () => true),
    });
    (useAppSession as jest.Mock).mockReturnValue({
      requestUserDataReset: jest.fn(async () => {}),
    });
    (triggerSonicFeedback as jest.Mock).mockClear();
    await AsyncStorage.clear();
  });

  it('completes onboarding with the new activation copy and routes to Home', async () => {
    await expect(hasSeenOnboarding()).resolves.toBe(false);

    const navigation = {
      replace: jest.fn(),
      goBack: jest.fn(),
      navigate: jest.fn(),
      canGoBack: () => false,
    };

    const { getByTestId, getAllByTestId } = render(
      <OnboardingScreen
        navigation={navigation as never}
        route={{ key: 'Onboarding', name: 'Onboarding', params: { mode: 'first-run' } } as never}
      />
    );

    expect(getByTestId('onboarding-progress-bar')).toBeTruthy();
    expect(getByTestId('onboarding-step-title')).toBeTruthy();

    const firstStepSegments = getAllByTestId('onboarding-progress-segment');
    expect(firstStepSegments).toHaveLength(3);
    expect(StyleSheet.flatten(firstStepSegments[0].props.style).backgroundColor).toBe(COLORS.curriculoSurface);
    expect(StyleSheet.flatten(firstStepSegments[1].props.style).backgroundColor).toBe(COLORS.buttonFill);
    expect(StyleSheet.flatten(firstStepSegments[2].props.style).backgroundColor).toBe(COLORS.buttonFill);

    fireEvent.press(getByTestId('onboarding-primary-action'));
    await waitFor(
      () => expect(StyleSheet.flatten(getAllByTestId('onboarding-progress-segment')[1].props.style).backgroundColor).toBe(COLORS.portfolioSurface)
    );

    const secondStepSegments = getAllByTestId('onboarding-progress-segment');
    expect(StyleSheet.flatten(secondStepSegments[0].props.style).backgroundColor).toBe(COLORS.curriculoSurface);
    expect(StyleSheet.flatten(secondStepSegments[1].props.style).backgroundColor).toBe(COLORS.portfolioSurface);
    expect(StyleSheet.flatten(secondStepSegments[2].props.style).backgroundColor).toBe(COLORS.buttonFill);

    fireEvent.press(getByTestId('onboarding-primary-action'));
    await waitFor(
      () => expect(StyleSheet.flatten(getAllByTestId('onboarding-progress-segment')[2].props.style).backgroundColor).toBe(COLORS.linkedinSurface)
    );

    const thirdStepSegments = getAllByTestId('onboarding-progress-segment');
    expect(StyleSheet.flatten(thirdStepSegments[0].props.style).backgroundColor).toBe(COLORS.curriculoSurface);
    expect(StyleSheet.flatten(thirdStepSegments[1].props.style).backgroundColor).toBe(COLORS.portfolioSurface);
    expect(StyleSheet.flatten(thirdStepSegments[2].props.style).backgroundColor).toBe(COLORS.linkedinSurface);

    fireEvent.press(getByTestId('onboarding-primary-action'));

    await waitFor(() => expect(navigation.replace).toHaveBeenCalledWith('Home', { entry: 'onboarding-first-run' }));
    expect(triggerSonicFeedback).not.toHaveBeenCalled();
    await expect(hasSeenOnboarding()).resolves.toBe(true);
  });

  it('keeps committed onboarding step changes silent', async () => {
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

    fireEvent.press(getByTestId('onboarding-primary-action'));
    await waitFor(() => expect(getByTestId('onboarding-secondary-action')).toBeTruthy());
    fireEvent.press(getByTestId('onboarding-secondary-action'));

    expect(triggerSonicFeedback).not.toHaveBeenCalled();
  });

  it('shows a ghost hint when the first step is reverse-swiped with nowhere to go back', () => {
    jest.useFakeTimers();

    const navigation = {
      replace: jest.fn(),
      goBack: jest.fn(),
      navigate: jest.fn(),
      canGoBack: () => false,
    };

    const { getByTestId, getByText, queryByTestId } = render(
      <OnboardingScreen
        navigation={navigation as never}
        route={{ key: 'Onboarding', name: 'Onboarding', params: { mode: 'first-run' } } as never}
      />
    );

    fireEvent(getByTestId('onboarding-swipe-surface'), 'onGestureEnd', {
      translationX: -500,
      translationY: 0,
    });

    expect(getByTestId('onboarding-reverse-swipe-hint')).toBeTruthy();
    expect(getByText('sem atalhos. comece pelo começo.')).toBeTruthy();
    expect(triggerSonicFeedback).not.toHaveBeenCalled();

    // The hint leaves the screen after 2.5 s.
    act(() => {
      jest.advanceTimersByTime(2500);
    });

    expect(queryByTestId('onboarding-reverse-swipe-hint')).toBeNull();
    jest.useRealTimers();
  });

  it('lets the first step skip the tutorial with "Pular tutorial"', async () => {
    await expect(hasSeenOnboarding()).resolves.toBe(false);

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

    fireEvent.press(getByTestId('onboarding-secondary-action'));

    await waitFor(() => expect(navigation.replace).toHaveBeenCalledWith('Home', { entry: 'onboarding-first-run' }));
    await expect(hasSeenOnboarding()).resolves.toBe(true);
  });

  it('opens onboarding in review mode from Home overflow action', async () => {
    const navigation = {
      navigate: jest.fn(),
      replace: jest.fn(),
      goBack: jest.fn(),
      canGoBack: () => false,
    };

    const { getByTestId, queryByTestId } = render(
      <HomeScreen
        navigation={navigation as never}
        route={{ key: 'Home', name: 'Home' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('home-menu-trigger')).toBeTruthy());
    expect(queryByTestId('home-first-run-helper')).toBeNull();
    fireEvent.press(getByTestId('home-menu-trigger'));
    fireEvent.press(getByTestId('home-menu-tutorial-action'));

    expect(navigation.navigate).toHaveBeenCalledWith('Onboarding', { mode: 'review' });
  });

  it('closes the Home overflow menu from the drawer close button', async () => {
    const navigation = {
      navigate: jest.fn(),
      replace: jest.fn(),
      goBack: jest.fn(),
      canGoBack: () => false,
    };

    const { getByTestId, queryByTestId } = render(
      <HomeScreen
        navigation={navigation as never}
        route={{ key: 'Home', name: 'Home' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('home-menu-trigger')).toBeTruthy());

    fireEvent.press(getByTestId('home-menu-trigger'));
    await waitFor(() => expect(getByTestId('home-menu-tutorial-action')).toBeTruthy());

    fireEvent.press(getByTestId('home-menu-close-action'));
    await waitFor(() => expect(queryByTestId('home-menu-tutorial-action')).toBeNull());
  });

  it('does not show the add-shortcut action in the Home overflow menu', async () => {
    const navigation = {
      navigate: jest.fn(),
      replace: jest.fn(),
      goBack: jest.fn(),
      canGoBack: () => false,
    };

    const { getByTestId, queryByTestId } = render(
      <HomeScreen
        navigation={navigation as never}
        route={{ key: 'Home', name: 'Home' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('home-menu-trigger')).toBeTruthy());

    fireEvent.press(getByTestId('home-menu-trigger'));
    await waitFor(() => expect(getByTestId('home-menu-language-action')).toBeTruthy());

    expect(queryByTestId('home-menu-add-shortcut-action')).toBeNull();
  });

  it('closes the Home overflow menu when tapping outside', async () => {
    const navigation = {
      navigate: jest.fn(),
      replace: jest.fn(),
      goBack: jest.fn(),
      canGoBack: () => false,
    };

    const { getByTestId, queryByTestId } = render(
      <HomeScreen
        navigation={navigation as never}
        route={{ key: 'Home', name: 'Home' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('home-menu-trigger')).toBeTruthy());

    fireEvent.press(getByTestId('home-menu-trigger'));
    await waitFor(() => expect(getByTestId('home-menu-tutorial-action')).toBeTruthy());

    fireEvent.press(getByTestId('home-menu-dismiss'));
    await waitFor(() => expect(queryByTestId('home-menu-tutorial-action')).toBeNull());
  });

  it('returns to the previous screen when review-mode onboarding finishes', async () => {
    const navigation = {
      replace: jest.fn(),
      goBack: jest.fn(),
      navigate: jest.fn(),
      canGoBack: () => true,
    };

    const { getByTestId, getAllByTestId } = render(
      <OnboardingScreen
        navigation={navigation as never}
        route={{ key: 'Onboarding', name: 'Onboarding', params: { mode: 'review' } } as never}
      />
    );

    fireEvent.press(getByTestId('onboarding-primary-action'));
    await waitFor(
      () => expect(StyleSheet.flatten(getAllByTestId('onboarding-progress-segment')[1].props.style).backgroundColor).toBe(COLORS.portfolioSurface)
    );
    fireEvent.press(getByTestId('onboarding-primary-action'));
    await waitFor(
      () => expect(StyleSheet.flatten(getAllByTestId('onboarding-progress-segment')[2].props.style).backgroundColor).toBe(COLORS.linkedinSurface)
    );

    fireEvent.press(getByTestId('onboarding-primary-action'));

    await waitFor(() => expect(navigation.goBack).toHaveBeenCalled());
    expect(navigation.replace).not.toHaveBeenCalled();
  });

  it('shows the first-run home helper when onboarding returns to Home', async () => {
    const navigation = {
      navigate: jest.fn(),
      replace: jest.fn(),
      goBack: jest.fn(),
      canGoBack: () => false,
    };

    const { getByTestId } = render(
      <HomeScreen
        navigation={navigation as never}
        route={{ key: 'Home', name: 'Home', params: { entry: 'onboarding-first-run' } } as never}
      />
    );

    await waitFor(() => expect(getByTestId('home-first-run-helper')).toBeTruthy());
  });

  it('hides the first-run home helper after any saved answer exists', async () => {
    await initDeckState('portfolio');
    await saveResponse('portfolio', 'portfolio-1', 'ja-fiz');

    const navigation = {
      navigate: jest.fn(),
      replace: jest.fn(),
      goBack: jest.fn(),
      canGoBack: () => false,
    };

    const { queryByTestId } = render(
      <HomeScreen
        navigation={navigation as never}
        route={{ key: 'Home', name: 'Home', params: { entry: 'onboarding-first-run' } } as never}
      />
    );

    await waitFor(() => expect(queryByTestId('home-first-run-helper')).toBeNull());
  });
});
