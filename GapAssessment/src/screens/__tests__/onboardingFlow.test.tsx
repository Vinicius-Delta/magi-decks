import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { OnboardingScreen } from '../OnboardingScreen';
import { HomeScreen } from '../HomeScreen';
import { hasSeenOnboarding } from '../../storage/onboardingStorage';
import { COLORS } from '../../theme/tokens';
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference';

jest.mock('../../hooks/useReducedMotionPreference', () => ({
  useReducedMotionPreference: jest.fn(),
}));

describe('onboarding flow conformance', () => {
  beforeEach(async () => {
    jest.restoreAllMocks();
    (useReducedMotionPreference as jest.Mock).mockReturnValue(true);
    await AsyncStorage.clear();
  });

  it('completes onboarding with "Começar diagnóstico" and routes to Home', async () => {
    await expect(hasSeenOnboarding()).resolves.toBe(false);

    const navigation = {
      replace: jest.fn(),
      goBack: jest.fn(),
      navigate: jest.fn(),
      canGoBack: () => false,
    };

    const { getByText, getByLabelText, getByTestId, getAllByTestId } = render(
      <OnboardingScreen
        navigation={navigation as never}
        route={{ key: 'Onboarding', name: 'Onboarding', params: { mode: 'first-run' } } as never}
      />
    );

    expect(getByText('Primeiro passo')).toBeTruthy();
    expect(
      getByText(/Toque em uma resposta para continuar\..*Deslize o card se preferir\./)
    ).toBeTruthy();
    expect(getByTestId('onboarding-progress-bar')).toBeTruthy();

    const firstStepSegments = getAllByTestId('onboarding-progress-segment');
    expect(firstStepSegments).toHaveLength(2);
    expect(StyleSheet.flatten(firstStepSegments[0].props.style).backgroundColor).toBe(COLORS.ember);
    expect(StyleSheet.flatten(firstStepSegments[1].props.style).backgroundColor).toBe(COLORS.singed);

    fireEvent.press(getByLabelText('Próximo'));
    await waitFor(() => expect(getByText('O diagnóstico é curto e fica no seu aparelho')).toBeTruthy());

    const secondStepSegments = getAllByTestId('onboarding-progress-segment');
    expect(StyleSheet.flatten(secondStepSegments[0].props.style).backgroundColor).toBe(COLORS.ember);
    expect(StyleSheet.flatten(secondStepSegments[1].props.style).backgroundColor).toBe(COLORS.ember);

    fireEvent.press(getByLabelText('Abrir diagnóstico'));

    await waitFor(() => expect(navigation.replace).toHaveBeenCalledWith('Home', { entry: 'onboarding-first-run' }));
    await expect(hasSeenOnboarding()).resolves.toBe(true);
  });

  it('lets the first step skip the tutorial with "Pular tutorial"', async () => {
    await expect(hasSeenOnboarding()).resolves.toBe(false);

    const navigation = {
      replace: jest.fn(),
      goBack: jest.fn(),
      navigate: jest.fn(),
      canGoBack: () => false,
    };

    const { getByLabelText, queryByLabelText } = render(
      <OnboardingScreen
        navigation={navigation as never}
        route={{ key: 'Onboarding', name: 'Onboarding', params: { mode: 'first-run' } } as never}
      />
    );

    expect(queryByLabelText('Voltar')).toBeNull();
    fireEvent.press(getByLabelText('Pular tutorial'));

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

    const { getByLabelText } = render(
      <HomeScreen
        navigation={navigation as never}
        route={{ key: 'Home', name: 'Home' } as never}
      />
    );

    await waitFor(() => expect(getByLabelText('Abrir menu')).toBeTruthy());
    fireEvent.press(getByLabelText('Abrir menu'));
    fireEvent.press(getByLabelText('Rever tutorial'));

    expect(navigation.navigate).toHaveBeenCalledWith('Onboarding', { mode: 'review' });
  });

  it('shows the first-run home summary when onboarding returns to Home', async () => {
    const navigation = {
      navigate: jest.fn(),
      replace: jest.fn(),
      goBack: jest.fn(),
      canGoBack: () => false,
    };

    const { getByText } = render(
      <HomeScreen
        navigation={navigation as never}
        route={{ key: 'Home', name: 'Home', params: { entry: 'onboarding-first-run' } } as never}
      />
    );

    await waitFor(() => expect(getByText('Primeiro passo')).toBeTruthy());
  });
});
