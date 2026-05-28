import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { ImprovementCollectionScreen } from '../ImprovementCollectionScreen';
import { getDeckById } from '../../data/decks';
import * as LocaleContextModule from '../../i18n/LocaleContext';
import { DEFAULT_LOCALE, type Locale } from '../../i18n/types';
import { translations } from '../../i18n/translations';
import * as ImprovementCollectionDataModule from '../improvementCollectionData';
import { initDeckState, saveResponse } from '../../storage/deckStorage';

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

  it('renders a review-style card with source deck context and inline expansion', async () => {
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

    await waitFor(() => expect(getByTestId('improvement-review-list')).toBeTruthy());
    expect(getByTestId(`improvement-card-affirmation-${deck.cards[0].id}`).props.children).toBe(deck.cards[0].affirmacao);
    expect(getByTestId(`improvement-card-source-title-${deck.cards[0].id}`).props.children).toBe(deck.title);
    expect(getByTestId(`improvement-card-${deck.cards[0].id}`).props.accessibilityLabel).toBe(
      translations['pt-BR']['review.item.expandA11y'].replace('{title}', deck.cards[0].affirmacao)
    );
    expect(getByTestId(`improvement-card-${deck.cards[0].id}`).props.accessibilityHint).toBe(
      translations['pt-BR']['review.item.expandHint']
    );
    expect(queryByText(translations['pt-BR']['improvement.sourceLabel'])).toBeNull();

    fireEvent.press(getByTestId(`improvement-card-${deck.cards[0].id}`));

    await waitFor(() => expect(getByTestId(`improvement-card-details-${deck.cards[0].id}`)).toBeTruthy());
    expect(getByText(deck.cards[0].dica)).toBeTruthy();
    for (const step of deck.cards[0].passos) {
      expect(getByText(step)).toBeTruthy();
    }
    expect(queryByTestId('improvement-masonry-gallery')).toBeNull();
    expect(queryByTestId('improvement-detail-sheet')).toBeNull();
    expect(queryByTestId('improvement-detail-close')).toBeNull();
    expect(queryByTestId('improvement-sheet-overlay')).toBeNull();
    expect(queryByTestId('review-retake-action')).toBeNull();
    expect(queryByTestId('review-completed-panel')).toBeNull();
  });

  it('replaces production masonry with the review-style stacked list', async () => {
    const deck = getDeckById('portfolio', 'pt-BR');

    if (!deck) {
      throw new Error('Expected portfolio deck to exist for Improve stack test.');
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

    await waitFor(() => expect(getByTestId('improvement-review-list')).toBeTruthy());
    expect(getByTestId(`improvement-card-${deck.cards[0].id}`)).toBeTruthy();
    expect(getByTestId(`improvement-card-${deck.cards[1].id}`)).toBeTruthy();
    expect(getByTestId(`improvement-card-source-title-${deck.cards[0].id}`).props.children).toBe(deck.title);
    expect(getByTestId(`improvement-card-source-title-${deck.cards[1].id}`).props.children).toBe(deck.title);
    expect(queryByTestId('improvement-carousel-position')).toBeNull();
    expect(queryByTestId('improvement-carousel-scroll')).toBeNull();
    expect(queryByTestId('improvement-masonry-gallery')).toBeNull();

    fireEvent.press(getByTestId(`improvement-card-${deck.cards[1].id}`));

    await waitFor(() =>
      expect(getByTestId(`improvement-card-details-${deck.cards[1].id}`)).toBeTruthy()
    );
    expect(queryByTestId('improvement-detail-sheet')).toBeNull();
  });

  it('renders a recoverable error state when loading the collection fails', async () => {
    jest
      .spyOn(ImprovementCollectionDataModule, 'loadImprovementCollection')
      .mockRejectedValueOnce(new Error('load failed'));

    const { getByTestId, getByText, queryByTestId } = render(
      <ImprovementCollectionScreen
        navigation={navigation as never}
        route={{ key: 'ImprovementCollection', name: 'ImprovementCollection' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('improvement-state-error')).toBeTruthy());
    expect(getByText(translations['pt-BR']['improvement.error.title'])).toBeTruthy();
    expect(getByText(translations['pt-BR']['improvement.error.body'])).toBeTruthy();
    expect(queryByTestId('improvement-review-list')).toBeNull();
  });

  it('retries after a load failure and clears the error state on success', async () => {
    const deck = getDeckById('curriculo', 'pt-BR');

    if (!deck) {
      throw new Error('Expected curriculo deck to exist for retry test.');
    }

    jest
      .spyOn(ImprovementCollectionDataModule, 'loadImprovementCollection')
      .mockRejectedValueOnce(new Error('load failed'))
      .mockResolvedValueOnce({
        hasSavedAnswers: true,
        items: [
          {
            deckId: 'curriculo',
            deckTitle: deck.title,
            cardId: deck.cards[0].id,
            affirmacao: deck.cards[0].affirmacao,
            dica: deck.cards[0].dica,
            passos: deck.cards[0].passos,
          },
        ],
      });

    const { getByTestId, getByText, queryByTestId } = render(
      <ImprovementCollectionScreen
        navigation={navigation as never}
        route={{ key: 'ImprovementCollection', name: 'ImprovementCollection' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('improvement-state-error')).toBeTruthy());

    fireEvent.press(getByText(translations['pt-BR']['common.tryAgain']));

    await waitFor(() => expect(getByTestId('improvement-review-list')).toBeTruthy());
    expect(queryByTestId('improvement-state-error')).toBeNull();
  });

  it('collapses an expanded card when the user presses it again', async () => {
    const deck = getDeckById('curriculo', 'pt-BR');

    if (!deck) {
      throw new Error('Expected curriculo deck to exist for collapse test.');
    }

    await initDeckState('curriculo');
    await saveResponse('curriculo', deck.cards[0].id, 'preciso-melhorar');

    const { getByTestId, queryByTestId } = render(
      <ImprovementCollectionScreen
        navigation={navigation as never}
        route={{ key: 'ImprovementCollection', name: 'ImprovementCollection' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('improvement-review-list')).toBeTruthy());

    fireEvent.press(getByTestId(`improvement-card-${deck.cards[0].id}`));
    await waitFor(() => expect(getByTestId(`improvement-card-details-${deck.cards[0].id}`)).toBeTruthy());

    fireEvent.press(getByTestId(`improvement-card-${deck.cards[0].id}`));

    await waitFor(() => expect(queryByTestId(`improvement-card-details-${deck.cards[0].id}`)).toBeNull());
  });

  it('keeps long affirmations and steps readable in the inline review stack', async () => {
    const longAffirmation =
      'Tenho uma explicacao longa o suficiente para ocupar varias linhas sem depender de cortes agressivos nesta tela de melhorar.';
    const longStep =
      'Detalhe a acao com contexto, evidencias e proximos passos em uma frase longa que continua legivel quando o texto quebra em varias linhas no aplicativo.';

    jest.spyOn(ImprovementCollectionDataModule, 'loadImprovementCollection').mockResolvedValueOnce({
      hasSavedAnswers: true,
      items: [
        {
          deckId: 'portfolio',
          deckTitle: 'Portfolio',
          cardId: 'portfolio-long',
          affirmacao: longAffirmation,
          dica: 'Use orientacoes claras.',
          passos: [longStep, `${longStep} Segunda parte.`],
        },
      ],
    });

    const { getByTestId, getByText } = render(
      <ImprovementCollectionScreen
        navigation={navigation as never}
        route={{ key: 'ImprovementCollection', name: 'ImprovementCollection' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('improvement-review-list')).toBeTruthy());
    fireEvent.press(getByTestId('improvement-card-portfolio-long'));

    await waitFor(() => expect(getByTestId('improvement-card-details-portfolio-long')).toBeTruthy());
    expect(getByTestId('improvement-card-affirmation-portfolio-long').props.children).toBe(longAffirmation);
    expect(StyleSheet.flatten(getByTestId('improvement-card-source-title-portfolio-long').props.style)).toMatchObject({
      flexShrink: 1,
    });
    expect(StyleSheet.flatten(getByTestId('improvement-card-affirmation-portfolio-long').props.style)).toMatchObject({
      flexShrink: 1,
    });
    expect(StyleSheet.flatten(getByText(longStep).props.style)).toMatchObject({
      flexShrink: 1,
    });
  });
});
