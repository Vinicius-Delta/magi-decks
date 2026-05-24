import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { OnboardingScreen } from '../OnboardingScreen';
import { HomeScreen } from '../HomeScreen';
import { hasSeenOnboarding } from '../../storage/onboardingStorage';
import { initDeckState, saveResponse } from '../../storage/deckStorage';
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

  it('completes onboarding with the new activation copy and routes to Home', async () => {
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

    expect(getByTestId('onboarding-progress-bar')).toBeTruthy();
    expect(getByText('Vamos descobrir o que enfraquece sua candidatura antes do próximo envio')).toBeTruthy();
    expect(
      getByText(
        /Em 10 a 15 minutos, a gente revisa currículo, portfólio e LinkedIn com você para encontrar o que ajustar/
      )
    ).toBeTruthy();

    const firstStepSegments = getAllByTestId('onboarding-progress-segment');
    expect(firstStepSegments).toHaveLength(3);
    expect(StyleSheet.flatten(firstStepSegments[0].props.style).backgroundColor).toBe(COLORS.ember);
    expect(StyleSheet.flatten(firstStepSegments[1].props.style).backgroundColor).toBe(COLORS.singed);
    expect(StyleSheet.flatten(firstStepSegments[2].props.style).backgroundColor).toBe(COLORS.singed);

    fireEvent.press(getByLabelText('Próximo'));
    await waitFor(
      () => expect(getByText('Agora, responda como alguém que está avaliando sua candidatura')).toBeTruthy()
    );
    expect(
      getByText('Confirmo: escolha quando a evidência já estiver clara, específica e convincente.')
    ).toBeTruthy();

    const secondStepSegments = getAllByTestId('onboarding-progress-segment');
    expect(StyleSheet.flatten(secondStepSegments[0].props.style).backgroundColor).toBe(COLORS.ember);
    expect(StyleSheet.flatten(secondStepSegments[1].props.style).backgroundColor).toBe(COLORS.ember);
    expect(StyleSheet.flatten(secondStepSegments[2].props.style).backgroundColor).toBe(COLORS.singed);

    fireEvent.press(getByLabelText('Próximo'));
    await waitFor(() => expect(getByText('No fim, você sai com uma lista clara do que corrigir primeiro')).toBeTruthy());
    expect(getByText(/No fim do deck, tudo que você marcou como "Vou melhorar" vira uma revisão objetiva/)).toBeTruthy();

    const thirdStepSegments = getAllByTestId('onboarding-progress-segment');
    expect(StyleSheet.flatten(thirdStepSegments[0].props.style).backgroundColor).toBe(COLORS.ember);
    expect(StyleSheet.flatten(thirdStepSegments[1].props.style).backgroundColor).toBe(COLORS.ember);
    expect(StyleSheet.flatten(thirdStepSegments[2].props.style).backgroundColor).toBe(COLORS.ember);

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

    const { getByLabelText, getByTestId, queryByTestId } = render(
      <HomeScreen
        navigation={navigation as never}
        route={{ key: 'Home', name: 'Home' } as never}
      />
    );

    await waitFor(() => expect(getByLabelText('Abrir menu')).toBeTruthy());
    expect(queryByTestId('home-first-run-helper')).toBeNull();
    fireEvent.press(getByTestId('home-menu-trigger'));
    fireEvent.press(getByLabelText('Rever tutorial'));

    expect(navigation.navigate).toHaveBeenCalledWith('Onboarding', { mode: 'review' });
  });

  it('toggles the Home overflow menu closed from the same trigger', async () => {
    const navigation = {
      navigate: jest.fn(),
      replace: jest.fn(),
      goBack: jest.fn(),
      canGoBack: () => false,
    };

    const { getByLabelText, getByTestId, queryByLabelText } = render(
      <HomeScreen
        navigation={navigation as never}
        route={{ key: 'Home', name: 'Home' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('home-menu-trigger')).toBeTruthy());

    fireEvent.press(getByTestId('home-menu-trigger'));
    await waitFor(() => expect(getByLabelText('Rever tutorial')).toBeTruthy());

    fireEvent.press(getByTestId('home-menu-trigger'));
    await waitFor(() => expect(queryByLabelText('Rever tutorial')).toBeNull());
  });

  it('closes the Home overflow menu when tapping outside', async () => {
    const navigation = {
      navigate: jest.fn(),
      replace: jest.fn(),
      goBack: jest.fn(),
      canGoBack: () => false,
    };

    const { getByLabelText, getByTestId, queryByLabelText } = render(
      <HomeScreen
        navigation={navigation as never}
        route={{ key: 'Home', name: 'Home' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('home-menu-trigger')).toBeTruthy());

    fireEvent.press(getByTestId('home-menu-trigger'));
    await waitFor(() => expect(getByLabelText('Rever tutorial')).toBeTruthy());

    fireEvent.press(getByTestId('home-menu-dismiss'));
    await waitFor(() => expect(queryByLabelText('Rever tutorial')).toBeNull());
  });

  it('returns to the previous screen when review-mode onboarding finishes', async () => {
    const navigation = {
      replace: jest.fn(),
      goBack: jest.fn(),
      navigate: jest.fn(),
      canGoBack: () => true,
    };

    const { getByLabelText, getByText } = render(
      <OnboardingScreen
        navigation={navigation as never}
        route={{ key: 'Onboarding', name: 'Onboarding', params: { mode: 'review' } } as never}
      />
    );

    fireEvent.press(getByLabelText('Próximo'));
    await waitFor(
      () => expect(getByText('Agora, responda como alguém que está avaliando sua candidatura')).toBeTruthy()
    );
    fireEvent.press(getByLabelText('Próximo'));
    await waitFor(() => expect(getByText('No fim, você sai com uma lista clara do que corrigir primeiro')).toBeTruthy());

    fireEvent.press(getByLabelText('Voltar à revisão'));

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

    const { getByTestId, getByText } = render(
      <HomeScreen
        navigation={navigation as never}
        route={{ key: 'Home', name: 'Home', params: { entry: 'onboarding-first-run' } } as never}
      />
    );

    await waitFor(() => expect(getByTestId('home-first-run-helper')).toBeTruthy());
    expect(getByText('Vamos escolher seu primeiro deck.')).toBeTruthy();
    expect(
      getByText(
        'Se as rejeições recentes apontam para um ponto específico, comece por esse deck. Se não houver um sinal claro, recomendamos começar pelo seu Currículo.'
      )
    ).toBeTruthy();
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
