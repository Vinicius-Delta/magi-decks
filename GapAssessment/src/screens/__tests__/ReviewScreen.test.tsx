import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import * as Reanimated from 'react-native-reanimated';

import { ReviewScreen } from '../ReviewScreen';
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference';
import * as LocaleContextModule from '../../i18n/LocaleContext';
import { DEFAULT_LOCALE, type Locale } from '../../i18n/types';
import { translations } from '../../i18n/translations';
import { getDeckById } from '../../data/decks';
import { triggerSonicFeedback } from '../../utils/sonicFeedback';
import * as DeckStorage from '../../storage/deckStorage';
import { getArchivedResult, initDeckState, loadDeckState, markDeckCompleted, saveResponse } from '../../storage/deckStorage';

jest.mock('../../hooks/useReducedMotionPreference', () => ({
  useReducedMotionPreference: jest.fn(),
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
}

async function renderReviewScreen(deckId: string) {
  const navigation = {
    navigate: jest.fn(),
    replace: jest.fn(),
    goBack: jest.fn(),
    canGoBack: () => true,
  };

  const screen = render(
    <ReviewScreen
      navigation={navigation as never}
      route={{ key: 'Review', name: 'Review', params: { deckId } } as never}
    />
  );

  await act(async () => {});

  return {
    ...screen,
    navigation,
  };
}

async function seedCompletedReviewDeck(deckId: 'portfolio' | 'curriculo', flaggedCount = 2) {
  const deck = getDeckById(deckId);
  if (!deck) {
    throw new Error(`Deck ${deckId} not found`);
  }

  await initDeckState(deckId);

  for (const [index, card] of deck.cards.entries()) {
    await saveResponse(deckId, card.id, index < flaggedCount ? 'preciso-melhorar' : 'ja-fiz');
  }

  await markDeckCompleted(deckId);
}

describe('ReviewScreen', () => {
  beforeEach(async () => {
    jest.restoreAllMocks();
    (useReducedMotionPreference as jest.Mock).mockReturnValue(false);
    mockLocale('pt-BR');
    (triggerSonicFeedback as jest.Mock).mockClear();
    await AsyncStorage.clear();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('defaults to the reduced-motion path until the accessibility preference is resolved', async () => {
    (useReducedMotionPreference as jest.Mock).mockReturnValue(null);
    const withSpringSpy = jest.spyOn(Reanimated, 'withSpring');
    await seedCompletedReviewDeck('portfolio', 1);

    const { getByTestId } = await renderReviewScreen('portfolio');

    await waitFor(() => expect(getByTestId('review-summary-title')).toBeTruthy());
    expect(withSpringSpy).not.toHaveBeenCalled();
  });

  it('cancels the automatic first-card expansion when the user opens another review card during the intro', async () => {
    jest.useFakeTimers();
    const deck = getDeckById('portfolio');

    if (!deck) {
      throw new Error('Expected portfolio deck to exist for test setup.');
    }

    await AsyncStorage.setItem(
      'deck_state_portfolio',
      JSON.stringify({
        deckId: 'portfolio',
        answers: {
          [deck.cards[0].id]: {
            cardId: deck.cards[0].id,
            response: 'preciso-melhorar',
            timestamp: Date.now(),
          },
          [deck.cards[1].id]: {
            cardId: deck.cards[1].id,
            response: 'preciso-melhorar',
            timestamp: Date.now(),
          },
        },
        startedAt: Date.now(),
        completedAt: Date.now(),
        archivedAt: null,
      })
    );

    const { getByTestId, queryByTestId } = await renderReviewScreen('portfolio');

    await waitFor(() => expect(getByTestId('review-summary-title')).toBeTruthy());
    expect(queryByTestId('review-item-details-portfolio-1')).toBeNull();

    await act(async () => {
      jest.advanceTimersByTime(260);
    });

    fireEvent.press(getByTestId('review-item-portfolio-1'));

    await act(async () => {
      jest.advanceTimersByTime(1200);
    });

    await waitFor(() => expect(getByTestId('review-item-details-portfolio-1')).toBeTruthy());
    expect(queryByTestId('review-item-details-portfolio-2')).toBeNull();
  });

  it('keeps the saved review result when the user cancels retake from review', async () => {
    await seedCompletedReviewDeck('curriculo');
    const { getByTestId, queryByTestId } = await renderReviewScreen('curriculo');

    await waitFor(() => expect(getByTestId('review-summary-title')).toBeTruthy());
    await waitFor(() => expect(getByTestId('review-retake-action')).toBeTruthy(), { timeout: 3000 });
    fireEvent.press(getByTestId('review-retake-action'));

    await waitFor(() => expect(getByTestId('review-retake-cancel-action')).toBeTruthy());
    fireEvent.press(getByTestId('review-retake-cancel-action'));

    await waitFor(() => expect(getByTestId('review-summary-title')).toBeTruthy());
    expect(queryByTestId('review-retake-confirm-action')).toBeNull();
    await expect(loadDeckState('curriculo')).resolves.toMatchObject({
      deckId: 'curriculo',
      completedAt: expect.any(Number),
    });
    await expect(getArchivedResult('curriculo')).resolves.toBeNull();
  });

  it('keeps the review visible when retake fails and shows the error inline', async () => {
    await seedCompletedReviewDeck('curriculo');
    jest.spyOn(console, 'error').mockImplementation(() => {});
    jest.spyOn(DeckStorage, 'archiveResult').mockRejectedValueOnce(new Error('boom'));

    const { getByTestId } = await renderReviewScreen('curriculo');

    await waitFor(() => expect(getByTestId('review-summary-title')).toBeTruthy());
    await waitFor(() => expect(getByTestId('review-retake-action')).toBeTruthy(), { timeout: 3000 });
    fireEvent.press(getByTestId('review-retake-action'));
    await waitFor(() => expect(getByTestId('review-retake-confirm-action')).toBeTruthy());

    fireEvent.press(getByTestId('review-retake-confirm-action'));

    await waitFor(() => expect(getByTestId('review-retake-zone')).toBeTruthy());
    expect(getByTestId('review-summary-title')).toBeTruthy();
    expect(getByTestId('review-retake-confirm-action')).toBeTruthy();
  });

  it('shows the first expanded review item and retake action immediately when reduced motion is enabled', async () => {
    (useReducedMotionPreference as jest.Mock).mockReturnValue(true);
    await seedCompletedReviewDeck('portfolio');

    const { getByTestId } = await renderReviewScreen('portfolio');

    await waitFor(() => expect(getByTestId('review-summary-title')).toBeTruthy());
    expect(getByTestId('review-item-details-portfolio-1')).toBeTruthy();
    expect(getByTestId('review-retake-action')).toBeTruthy();
  });

  it('shows the completed-deck panel and keeps retake available when all items are approved', async () => {
    (useReducedMotionPreference as jest.Mock).mockReturnValue(true);
    await seedCompletedReviewDeck('portfolio', 0);

    const { getByTestId, getByText, queryByTestId } = await renderReviewScreen('portfolio');

    await waitFor(() => expect(getByTestId('review-summary-title')).toBeTruthy());
    expect(getByTestId('review-clear-state')).toBeTruthy();
    expect(getByTestId('review-clear-state-seal')).toBeTruthy();
    expect(getByTestId('review-clear-state-readout')).toBeTruthy();
    expect(getByText('Nenhum ponto sinalizado no seu Portfólio.')).toBeTruthy();
    expect(queryByTestId('review-item-portfolio-1')).toBeNull();
    expect(getByTestId('review-retake-action')).toBeTruthy();
  });

  it('localizes the completed-deck supporting copy for pt-BR and en', async () => {
    (useReducedMotionPreference as jest.Mock).mockReturnValue(true);
    await seedCompletedReviewDeck('portfolio', 0);

    mockLocale('pt-BR');
    const pt = await renderReviewScreen('portfolio');
    await waitFor(() => expect(pt.getByText('Nenhum ponto sinalizado no seu Portfólio.')).toBeTruthy());
    pt.unmount();

    mockLocale('en');
    const en = await renderReviewScreen('portfolio');
    await waitFor(() => expect(en.getByText('No flagged points in your portfolio.')).toBeTruthy());
  });

  it('keeps the first review item and retake action hidden until the intro sequence completes in normal motion', async () => {
    await seedCompletedReviewDeck('curriculo');

    const { getByTestId, queryByTestId } = await renderReviewScreen('curriculo');

    await waitFor(() => expect(getByTestId('review-summary-title')).toBeTruthy());
    expect(queryByTestId('review-item-details-curriculo-1')).toBeNull();
    expect(queryByTestId('review-retake-action')).toBeNull();

    await waitFor(() => expect(getByTestId('review-item-details-curriculo-1')).toBeTruthy(), { timeout: 2000 });
    await waitFor(() => expect(getByTestId('review-retake-action')).toBeTruthy(), { timeout: 2000 });
  });

  it('keeps review item expansion silent', async () => {
    jest.useFakeTimers();
    await seedCompletedReviewDeck('portfolio');

    const { getByTestId, queryByTestId } = await renderReviewScreen('portfolio');

    await waitFor(() => expect(getByTestId('review-summary-title')).toBeTruthy());
    expect(queryByTestId('review-item-details-portfolio-1')).toBeNull();
    expect(triggerSonicFeedback).not.toHaveBeenCalled();

    await act(async () => {
      jest.advanceTimersByTime(600);
    });

    expect(triggerSonicFeedback).not.toHaveBeenCalled();

    await act(async () => {
      jest.advanceTimersByTime(40);
    });

    await waitFor(() => expect(getByTestId('review-item-details-portfolio-1')).toBeTruthy());
    expect(triggerSonicFeedback).not.toHaveBeenCalled();

    fireEvent.press(getByTestId('review-item-portfolio-1'));
    fireEvent.press(getByTestId('review-item-portfolio-1'));

    expect(triggerSonicFeedback).not.toHaveBeenCalled();
  });

  it('shows Ver todas as dicas in the footer instead of Voltar after review loads', async () => {
    (useReducedMotionPreference as jest.Mock).mockReturnValue(true);
    await seedCompletedReviewDeck('portfolio');

    const { getByTestId, getByText, queryByText } = await renderReviewScreen('portfolio');

    await waitFor(() => expect(getByTestId('review-all-tips-toggle-action')).toBeTruthy());
    expect(getByText('Ver todas as dicas')).toBeTruthy();
    expect(queryByText('Voltar')).toBeNull();
  });

  it('toggles to all tips and back to flagged-only on a mixed deck', async () => {
    (useReducedMotionPreference as jest.Mock).mockReturnValue(true);
    const deck = getDeckById('portfolio');
    if (!deck) {
      throw new Error('Expected portfolio deck to exist for test setup.');
    }

    await seedCompletedReviewDeck('portfolio', 2);

    const { getByTestId, getByText, queryByTestId } = await renderReviewScreen('portfolio');

    await waitFor(() => expect(getByTestId('review-all-tips-toggle-action')).toBeTruthy());
    expect(getByTestId('review-item-portfolio-1')).toBeTruthy();
    expect(queryByTestId(`review-item-${deck.cards[2].id}`)).toBeNull();

    fireEvent.press(getByTestId('review-all-tips-toggle-action'));

    await waitFor(() => expect(getByText('Todas as dicas do seu Portfólio')).toBeTruthy());
    expect(getByTestId(`review-item-${deck.cards[0].id}`)).toBeTruthy();
    expect(getByTestId(`review-item-${deck.cards[deck.cards.length - 1].id}`)).toBeTruthy();
    expect(getByText('Ver só sinalizados')).toBeTruthy();

    fireEvent.press(getByTestId('review-all-tips-toggle-action'));

    await waitFor(() => expect(getByText('Melhore estes 2 pontos no seu Portfólio:')).toBeTruthy());
    expect(queryByTestId(`review-item-${deck.cards[2].id}`)).toBeNull();
    expect(getByText('Ver todas as dicas')).toBeTruthy();
  });

  it('shows the full muted list from clear state when every card is ja-fiz', async () => {
    (useReducedMotionPreference as jest.Mock).mockReturnValue(true);
    const deck = getDeckById('portfolio');
    if (!deck) {
      throw new Error('Expected portfolio deck to exist for test setup.');
    }

    await seedCompletedReviewDeck('portfolio', 0);

    const { getByTestId, queryByTestId } = await renderReviewScreen('portfolio');

    await waitFor(() => expect(getByTestId('review-clear-state')).toBeTruthy());
    expect(queryByTestId(`review-item-${deck.cards[0].id}`)).toBeNull();

    fireEvent.press(getByTestId('review-all-tips-toggle-action'));

    await waitFor(() => expect(queryByTestId('review-clear-state')).toBeNull());
    expect(getByTestId(`review-item-${deck.cards[0].id}`)).toBeTruthy();
    expect(getByTestId(`review-item-${deck.cards[0].id}-approved-badge`)).toBeTruthy();
  });

  it('marks ja-fiz cards as approved in all-tips mode on a mixed deck', async () => {
    (useReducedMotionPreference as jest.Mock).mockReturnValue(true);
    const deck = getDeckById('portfolio');
    if (!deck) {
      throw new Error('Expected portfolio deck to exist for test setup.');
    }

    await seedCompletedReviewDeck('portfolio', 1);

    const { getByTestId, queryByTestId } = await renderReviewScreen('portfolio');

    await waitFor(() => expect(getByTestId('review-all-tips-toggle-action')).toBeTruthy());
    fireEvent.press(getByTestId('review-all-tips-toggle-action'));

    await waitFor(() => expect(getByTestId(`review-item-${deck.cards[1].id}-approved-badge`)).toBeTruthy());
    expect(queryByTestId(`review-item-${deck.cards[0].id}-approved-badge`)).toBeNull();
  });

  it('keeps header back and retake available in all-tips mode', async () => {
    (useReducedMotionPreference as jest.Mock).mockReturnValue(true);
    await seedCompletedReviewDeck('portfolio', 1);

    const { getByTestId, navigation } = await renderReviewScreen('portfolio');

    await waitFor(() => expect(getByTestId('review-all-tips-toggle-action')).toBeTruthy());
    fireEvent.press(getByTestId('review-all-tips-toggle-action'));
    await waitFor(() => expect(getByTestId('review-retake-action')).toBeTruthy());

    fireEvent.press(getByTestId('review-back-action'));
    expect(navigation.replace).toHaveBeenCalledWith('Home');
  });
});
