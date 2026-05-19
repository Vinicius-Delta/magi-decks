import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, waitFor } from '@testing-library/react-native';

import { OnboardingScreen } from '../OnboardingScreen';
import { HomeScreen } from '../HomeScreen';
import { hasSeenOnboarding } from '../../storage/onboardingStorage';

describe('onboarding flow conformance', () => {
  beforeEach(async () => {
    jest.restoreAllMocks();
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

    const { getByText, getByLabelText } = render(
      <OnboardingScreen
        navigation={navigation as never}
        route={{ key: 'Onboarding', name: 'Onboarding', params: { mode: 'first-run' } } as never}
      />
    );

    fireEvent.press(getByLabelText('Próximo'));
    await waitFor(() => expect(getByText('Como funciona')).toBeTruthy());

    fireEvent.press(getByLabelText('Começar diagnóstico'));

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
});
