import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, waitFor } from '@testing-library/react-native';

import { ImprovementCollectionScreen } from '../ImprovementCollectionScreen';
import { getDeckById } from '../../data/decks';
import * as LocaleContextModule from '../../i18n/LocaleContext';
import { DEFAULT_LOCALE, type Locale } from '../../i18n/types';
import { translations } from '../../i18n/translations';
import * as EntryRitualDataModule from '../entryRitualData';
import { initDeckState, saveResponse } from '../../storage/deckStorage';
import { getLocalDayKey, saveEntryRitualStoredState } from '../../storage/entryRitualStorage';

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
    navigation.navigate.mockReset();
    navigation.replace.mockReset();
    await AsyncStorage.clear();
  });

  it('renders the locked ritual state before the first unlock threshold is met', async () => {
    const { getByTestId, getByText } = render(
      <ImprovementCollectionScreen
        navigation={navigation as never}
        route={{ key: 'EntryRitual', name: 'EntryRitual' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('entry-ritual-state-locked')).toBeTruthy());
    expect(getByText(translations['pt-BR']['entryRitual.locked.body'])).toBeTruthy();
  });

  it('recommends one next focus after unlock and enters the focus surface on start now', async () => {
    const curriculo = getDeckById('curriculo', 'pt-BR');
    const portfolio = getDeckById('portfolio', 'pt-BR');
    const linkedin = getDeckById('linkedin', 'pt-BR');

    if (!curriculo || !portfolio || !linkedin) {
      throw new Error('Expected all decks to exist for Entry Ritual test setup.');
    }

    await initDeckState('curriculo');
    await initDeckState('portfolio');
    await initDeckState('linkedin');
    await saveResponse('curriculo', curriculo.cards[0].id, 'preciso-melhorar');
    await saveResponse('portfolio', portfolio.cards[0].id, 'preciso-melhorar');
    await saveResponse('linkedin', linkedin.cards[0].id, 'preciso-melhorar');

    const { getByTestId } = render(
      <ImprovementCollectionScreen
        navigation={navigation as never}
        route={{ key: 'EntryRitual', name: 'EntryRitual' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('entry-ritual-recommendation')).toBeTruthy());
    expect(getByTestId(`entry-ritual-item-${curriculo.cards[0].id}`)).toBeTruthy();

    fireEvent.press(getByTestId('entry-ritual-start-now'));

    await waitFor(() => expect(getByTestId('entry-ritual-focus-surface')).toBeTruthy());
    expect(getByTestId(`entry-ritual-focus-${curriculo.cards[0].id}`)).toBeTruthy();
  });

  it('returns to the deck catalog when later is chosen', async () => {
    const curriculo = getDeckById('curriculo', 'pt-BR');
    const portfolio = getDeckById('portfolio', 'pt-BR');
    const linkedin = getDeckById('linkedin', 'pt-BR');

    if (!curriculo || !portfolio || !linkedin) {
      throw new Error('Expected all decks to exist for later-action test setup.');
    }

    await initDeckState('curriculo');
    await initDeckState('portfolio');
    await initDeckState('linkedin');
    await saveResponse('curriculo', curriculo.cards[0].id, 'preciso-melhorar');
    await saveResponse('portfolio', portfolio.cards[0].id, 'preciso-melhorar');
    await saveResponse('linkedin', linkedin.cards[0].id, 'preciso-melhorar');

    const { getByTestId } = render(
      <ImprovementCollectionScreen
        navigation={navigation as never}
        route={{ key: 'EntryRitual', name: 'EntryRitual' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('entry-ritual-recommendation')).toBeTruthy());
    fireEvent.press(getByTestId('entry-ritual-later'));

    expect(navigation.replace).toHaveBeenCalledWith('Home');
  });

  it('shows the no-focus state after unlock when no eligible recommendation remains', async () => {
    await saveEntryRitualStoredState({
      unlockedAt: 1,
      rememberedLastStarted: null,
      dailyFocusLock: null,
    });

    const { getByTestId, getByText } = render(
      <ImprovementCollectionScreen
        navigation={navigation as never}
        route={{ key: 'EntryRitual', name: 'EntryRitual' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('entry-ritual-state-no-focus')).toBeTruthy());
    expect(getByText(translations['pt-BR']['entryRitual.noFocus.body'])).toBeTruthy();
  });

  it('shows the completion state when saved progress clears the locked focus', async () => {
    const deck = getDeckById('curriculo', 'pt-BR');

    if (!deck) {
      throw new Error('Expected curriculo deck to exist for completion test.');
    }

    await initDeckState('curriculo');
    await saveResponse('curriculo', deck.cards[0].id, 'ja-fiz');

    const dayKey = getLocalDayKey(Date.now());
    await saveEntryRitualStoredState({
      unlockedAt: 1,
      rememberedLastStarted: {
        deckId: 'curriculo',
        cardId: deck.cards[0].id,
        dayKey,
      },
      dailyFocusLock: {
        dayKey,
        item: {
          deckId: 'curriculo',
          deckTitle: deck.title,
          cardId: deck.cards[0].id,
          affirmacao: deck.cards[0].affirmacao,
          dica: deck.cards[0].dica,
          passos: deck.cards[0].passos,
        },
      },
    });

    const { getByTestId } = render(
      <ImprovementCollectionScreen
        navigation={navigation as never}
        route={{ key: 'EntryRitual', name: 'EntryRitual' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('entry-ritual-state-completion')).toBeTruthy());
    expect(getByTestId(`entry-ritual-completed-${deck.cards[0].id}`)).toBeTruthy();
  });

  it('renders a recoverable error state and retries successfully', async () => {
    const deck = getDeckById('curriculo', 'pt-BR');

    if (!deck) {
      throw new Error('Expected curriculo deck to exist for retry test.');
    }

    jest
      .spyOn(EntryRitualDataModule, 'loadEntryRitualSnapshot')
      .mockRejectedValueOnce(new Error('load failed'))
      .mockResolvedValueOnce({
        status: 'recommendation',
        hasUnlocked: true,
        eligibleCount: 1,
        selectedItem: {
          deckId: 'curriculo',
          deckTitle: deck.title,
          cardId: deck.cards[0].id,
          affirmacao: deck.cards[0].affirmacao,
          dica: deck.cards[0].dica,
          passos: deck.cards[0].passos,
        },
      });

    const { getByTestId, getByText } = render(
      <ImprovementCollectionScreen
        navigation={navigation as never}
        route={{ key: 'EntryRitual', name: 'EntryRitual' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('entry-ritual-state-error')).toBeTruthy());

    fireEvent.press(getByText(translations['pt-BR']['common.tryAgain']));

    await waitFor(() => expect(getByTestId('entry-ritual-recommendation')).toBeTruthy());
  });
});
