import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { ImprovementCollectionScreen } from '../ImprovementCollectionScreen';
import { getDeckById } from '../../data/decks';
import * as LocaleContextModule from '../../i18n/LocaleContext';
import { DEFAULT_LOCALE, type Locale } from '../../i18n/types';
import { translations } from '../../i18n/translations';
import { initDeckState, saveResponse } from '../../storage/deckStorage';
import { COLORS } from '../../theme/tokens';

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

describe('ImprovementCollectionScreen', () => {
  const navigation = {
    navigate: jest.fn(),
    replace: jest.fn(),
    goBack: jest.fn(),
    canGoBack: () => true,
  };

  beforeEach(async () => {
    jest.restoreAllMocks();
    mockLocale('pt-BR');
    await AsyncStorage.clear();
  });

  it('does not render an empty state before Improve is unlocked', async () => {
    const { getByTestId, queryByTestId } = render(
      <ImprovementCollectionScreen
        navigation={navigation as never}
        route={{ key: 'ImprovementCollection', name: 'ImprovementCollection' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('improvement-collection-screen')).toBeTruthy());
    expect(queryByTestId('improvement-state-clear')).toBeNull();
    expect(queryByTestId('improvement-state-unstarted')).toBeNull();
  });

  it('renders the Clear Improvement State when saved answers exist with no flagged cards', async () => {
    await initDeckState('portfolio');
    await saveResponse('portfolio', 'portfolio-1', 'ja-fiz');

    const { getByTestId, queryByTestId } = render(
      <ImprovementCollectionScreen
        navigation={navigation as never}
        route={{ key: 'ImprovementCollection', name: 'ImprovementCollection' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('improvement-state-clear')).toBeTruthy());
    expect(queryByTestId('improvement-state-unstarted')).toBeNull();
  });

  it('keeps the clear empty state hidden when a deck was only started without answers', async () => {
    await initDeckState('portfolio');

    const { getByTestId, queryByTestId } = render(
      <ImprovementCollectionScreen
        navigation={navigation as never}
        route={{ key: 'ImprovementCollection', name: 'ImprovementCollection' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('improvement-collection-screen')).toBeTruthy());
    expect(queryByTestId('improvement-state-clear')).toBeNull();
  });

  it('renders a masonry tile with only the affirmation and opens read-only detail in a bottom sheet', async () => {
    const deck = getDeckById('curriculo', 'pt-BR');

    if (!deck) {
      throw new Error('Expected curriculo deck to exist for Improvement Collection screen test.');
    }

    await initDeckState('curriculo');
    await saveResponse('curriculo', deck.cards[0].id, 'preciso-melhorar');

    const { getByTestId, getByText, queryByTestId, queryByText } = render(
      <ImprovementCollectionScreen
        navigation={navigation as never}
        route={{ key: 'ImprovementCollection', name: 'ImprovementCollection' } as never}
      />
    );

    await waitFor(() => expect(getByTestId(`improvement-card-${deck.cards[0].id}`)).toBeTruthy());
    expect(getByTestId(`improvement-tile-affirmation-${deck.cards[0].id}`).props.children).toBe(deck.cards[0].affirmacao);
    expect(StyleSheet.flatten(getByTestId(`improvement-tile-accent-${deck.cards[0].id}`).props.style).backgroundColor).toBe(
      COLORS.curriculoAccent
    );
    expect(queryByText(deck.title)).toBeNull();
    expect(queryByText(translations['pt-BR']['improvement.sourceLabel'])).toBeNull();

    fireEvent.press(getByTestId(`improvement-card-${deck.cards[0].id}`));

    await waitFor(() => expect(getByTestId('improvement-detail-sheet')).toBeTruthy());
    expect(getByTestId('improvement-card-source-title').props.children).toBe(deck.title);
    expect(getByTestId('improvement-card-affirmation').props.children).toBe(deck.cards[0].affirmacao);
    expect(getByTestId('improvement-card-tip').props.children).toBe(deck.cards[0].dica);
    expect(getByTestId('improvement-card-steps')).toBeTruthy();
    for (const step of deck.cards[0].passos) {
      expect(getByText(step)).toBeTruthy();
    }
    expect(queryByTestId('improvement-card-mark-improved')).toBeNull();
    expect(queryByTestId('improvement-card-source-jump')).toBeNull();
  });

  it('replaces the carousel with masonry tiles and opens the selected card detail without tile deck headers', async () => {
    const deck = getDeckById('portfolio', 'pt-BR');

    if (!deck) {
      throw new Error('Expected portfolio deck to exist for masonry navigation test.');
    }

    await initDeckState('portfolio');
    await saveResponse('portfolio', deck.cards[0].id, 'preciso-melhorar');
    await saveResponse('portfolio', deck.cards[1].id, 'preciso-melhorar');

    const { getByTestId, queryByTestId, queryByText } = render(
      <ImprovementCollectionScreen
        navigation={navigation as never}
        route={{ key: 'ImprovementCollection', name: 'ImprovementCollection' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('improvement-masonry-gallery')).toBeTruthy());
    expect(getByTestId(`improvement-card-${deck.cards[0].id}`)).toBeTruthy();
    expect(getByTestId(`improvement-card-${deck.cards[1].id}`)).toBeTruthy();
    expect(queryByTestId('improvement-carousel-position')).toBeNull();
    expect(queryByTestId('improvement-carousel-scroll')).toBeNull();
    expect(queryByText(deck.title)).toBeNull();

    fireEvent.press(getByTestId(`improvement-card-${deck.cards[1].id}`));

    await waitFor(() =>
      expect(getByTestId('improvement-card-affirmation').props.children).toBe(deck.cards[1].affirmacao)
    );
  });
});
