import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StyleSheet } from 'react-native';
import { fireEvent, render, waitFor } from '@testing-library/react-native';

import { ImprovementCollectionScreen } from '../ImprovementCollectionScreen';
import { getDeckById } from '../../data/decks';
import * as LocaleContextModule from '../../i18n/LocaleContext';
import { DEFAULT_LOCALE, type Locale } from '../../i18n/types';
import { translations } from '../../i18n/translations';
import * as EntryRitualDataModule from '../entryRitualData';
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference';
import { triggerSonicFeedback } from '../../utils/sonicFeedback';
import { initDeckState, loadDeckState, markDeckCompleted, saveResponse } from '../../storage/deckStorage';
import { getLocalDayKey, saveEntryRitualStoredState } from '../../storage/entryRitualStorage';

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

describe('ImprovementCollectionScreen', () => {
  const navigation = {
    navigate: jest.fn(),
    replace: jest.fn(),
    goBack: jest.fn(),
    canGoBack: () => true,
  };

  beforeEach(async () => {
    jest.restoreAllMocks();
    (useReducedMotionPreference as jest.Mock).mockReturnValue(true);
    mockLocale('pt-BR');
    (triggerSonicFeedback as jest.Mock).mockClear();
    navigation.navigate.mockReset();
    navigation.replace.mockReset();
    await AsyncStorage.clear();
  });

  it('renders the locked ritual state before the first unlock threshold is met', async () => {
    const { getByTestId, queryByTestId, getByText } = render(
      <ImprovementCollectionScreen
        navigation={navigation as never}
        route={{ key: 'EntryRitual', name: 'EntryRitual' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('entry-ritual-state-locked')).toBeTruthy());
    expect(queryByTestId('entry-ritual-progress-header')).toBeNull();
    expect(getByText(translations['pt-BR']['entryRitual.locked.body'])).toBeTruthy();
  });

  it('renders the progress rail with correct fills during pre-reveal', async () => {
    const curriculo = getDeckById('curriculo', 'pt-BR');
    const portfolio = getDeckById('portfolio', 'pt-BR');
    const linkedin = getDeckById('linkedin', 'pt-BR');

    if (!curriculo || !portfolio || !linkedin) {
      throw new Error('Expected all decks to exist for Entry Ritual progress test setup.');
    }

    await initDeckState('curriculo');
    await initDeckState('portfolio');
    await initDeckState('linkedin');
    await saveResponse('curriculo', curriculo.cards[0].id, 'preciso-melhorar');
    await saveResponse('portfolio', portfolio.cards[0].id, 'ja-fiz');
    for (const card of linkedin.cards) {
      await saveResponse('linkedin', card.id, 'ja-fiz');
    }
    await markDeckCompleted('curriculo');

    const { getByTestId } = render(
      <ImprovementCollectionScreen
        navigation={navigation as never}
        route={{ key: 'EntryRitual', name: 'EntryRitual' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('entry-ritual-pre-reveal')).toBeTruthy());
    expect(getByTestId('entry-ritual-progress-header')).toBeTruthy();

    const scrollView = getByTestId('entry-ritual-scroll-view');
    const orderedTestIds = scrollView
      .findAll((node: { props?: { testID?: unknown } }) => typeof node.props?.testID === 'string')
      .map((node: { props?: { testID?: unknown } }) => node.props?.testID as string);

    expect(orderedTestIds.indexOf('entry-ritual-progress-header')).toBeGreaterThanOrEqual(0);
    expect(orderedTestIds.indexOf('entry-ritual-progress-header')).toBeGreaterThan(
      orderedTestIds.indexOf('entry-ritual-pre-reveal')
    );

    const curriculoFillStyle = StyleSheet.flatten(
      getByTestId('entry-ritual-progress-segment-fill-curriculo').props.style
    );
    const portfolioFillStyle = StyleSheet.flatten(
      getByTestId('entry-ritual-progress-segment-fill-portfolio').props.style
    );
    const linkedinFillStyle = StyleSheet.flatten(
      getByTestId('entry-ritual-progress-segment-fill-linkedin').props.style
    );

    expect(curriculoFillStyle.width).toBe('0%');
    expect(Number.parseFloat(portfolioFillStyle.width)).toBeCloseTo((1 / portfolio.cards.length) * 100, 4);
    expect(Number.parseFloat(portfolioFillStyle.width)).toBeGreaterThan(0);
    expect(Number.parseFloat(portfolioFillStyle.width)).toBeLessThan(100);
    expect(linkedinFillStyle.width).toBe('100%');
  });

  it('shows a facedown ritual card after unlock and reveals one next focus on tap', async () => {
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
    await markDeckCompleted('curriculo');

    const { getByTestId, getByText, queryByText } = render(
      <ImprovementCollectionScreen
        navigation={navigation as never}
        route={{ key: 'EntryRitual', name: 'EntryRitual' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('entry-ritual-pre-reveal')).toBeTruthy());
    expect(getByTestId('entry-ritual-stack-back')).toBeTruthy();
    expect(getByTestId('entry-ritual-stack-front')).toBeTruthy();

    fireEvent.press(getByTestId('entry-ritual-pre-reveal'));

    await waitFor(() => expect(getByTestId('entry-ritual-focus-surface')).toBeTruthy());
    expect(triggerSonicFeedback).toHaveBeenCalledWith('ritual-reveal');
    expect(getByTestId('entry-ritual-stack-back')).toBeTruthy();
    expect(getByTestId(`entry-ritual-focus-${curriculo.cards[0].id}`)).toBeTruthy();
    expect(getByText(curriculo.cards[0].tituloAcao)).toBeTruthy();
    expect(queryByText(curriculo.cards[0].affirmacao)).toBeNull();
  });

  it('keeps flow intact with cinematic reveal when reduced motion is disabled', async () => {
    (useReducedMotionPreference as jest.Mock).mockReturnValue(false);

    const curriculo = getDeckById('curriculo', 'pt-BR');
    const portfolio = getDeckById('portfolio', 'pt-BR');
    const linkedin = getDeckById('linkedin', 'pt-BR');

    if (!curriculo || !portfolio || !linkedin) {
      throw new Error('Expected all decks to exist for cinematic reveal test setup.');
    }

    await initDeckState('curriculo');
    await initDeckState('portfolio');
    await initDeckState('linkedin');
    await saveResponse('curriculo', curriculo.cards[0].id, 'preciso-melhorar');
    await markDeckCompleted('curriculo');

    const { getByTestId } = render(
      <ImprovementCollectionScreen
        navigation={navigation as never}
        route={{ key: 'EntryRitual', name: 'EntryRitual' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('entry-ritual-pre-reveal')).toBeTruthy());

    fireEvent.press(getByTestId('entry-ritual-pre-reveal'));
    await waitFor(() => expect(getByTestId('entry-ritual-focus-surface')).toBeTruthy());
  });

  it('returns to the deck catalog on later after reveal and resumes the same focus later that day', async () => {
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
    await markDeckCompleted('curriculo');

    const { getByTestId, getByText, queryByText, unmount } = render(
      <ImprovementCollectionScreen
        navigation={navigation as never}
        route={{ key: 'EntryRitual', name: 'EntryRitual' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('entry-ritual-pre-reveal')).toBeTruthy());
    fireEvent.press(getByTestId('entry-ritual-pre-reveal'));
    await waitFor(() => expect(getByTestId('entry-ritual-focus-surface')).toBeTruthy());
    expect(getByTestId('entry-ritual-daily-lock-countdown')).toBeTruthy();
    expect(getByText(curriculo.cards[0].tituloAcao)).toBeTruthy();
    expect(queryByText(curriculo.cards[0].affirmacao)).toBeNull();
    fireEvent.press(getByTestId('entry-ritual-remind-later'));

    await waitFor(() => expect(navigation.replace).toHaveBeenCalled());
    expect(navigation.replace).toHaveBeenCalledWith(
      'Home',
      expect.objectContaining({
        reminderToast: expect.objectContaining({
          message: expect.any(String),
        }),
      })
    );

    unmount();
    navigation.replace.mockReset();

    const resumed = render(
      <ImprovementCollectionScreen
        navigation={navigation as never}
        route={{ key: 'EntryRitual', name: 'EntryRitual' } as never}
      />
    );

    await waitFor(() => expect(resumed.getByTestId('entry-ritual-focus-surface')).toBeTruthy());
    expect(resumed.getByTestId('entry-ritual-daily-lock-countdown')).toBeTruthy();
    expect(resumed.getByTestId('entry-ritual-focus-reminder-hint')).toBeTruthy();
    expect(resumed.getByTestId(`entry-ritual-focus-${curriculo.cards[0].id}`)).toBeTruthy();
    expect(resumed.getByText(curriculo.cards[0].tituloAcao)).toBeTruthy();
    expect(resumed.queryByText(curriculo.cards[0].affirmacao)).toBeNull();
  });

  it('passes a time-specific reminder success toast to Deck Catalog after scheduling', async () => {
    jest.spyOn(EntryRitualDataModule, 'scheduleEntryRitualReminder').mockResolvedValue({
      status: 'scheduled',
      localTimeLabel: '3:30 PM',
      replacedExisting: false,
    });

    const curriculo = getDeckById('curriculo', 'pt-BR');
    const portfolio = getDeckById('portfolio', 'pt-BR');
    const linkedin = getDeckById('linkedin', 'pt-BR');

    if (!curriculo || !portfolio || !linkedin) {
      throw new Error('Expected all decks to exist for reminder success toast test setup.');
    }

    await initDeckState('curriculo');
    await initDeckState('portfolio');
    await initDeckState('linkedin');
    await saveResponse('curriculo', curriculo.cards[0].id, 'preciso-melhorar');
    await markDeckCompleted('curriculo');

    const { getByTestId } = render(
      <ImprovementCollectionScreen
        navigation={navigation as never}
        route={{ key: 'EntryRitual', name: 'EntryRitual' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('entry-ritual-pre-reveal')).toBeTruthy());
    fireEvent.press(getByTestId('entry-ritual-pre-reveal'));
    await waitFor(() => expect(getByTestId('entry-ritual-focus-surface')).toBeTruthy());

    fireEvent.press(getByTestId('entry-ritual-remind-later'));

    await waitFor(() => expect(navigation.replace).toHaveBeenCalled());
    expect(navigation.replace).toHaveBeenCalledWith(
      'Home',
      expect.objectContaining({
        reminderToast: expect.objectContaining({
          message: expect.stringContaining('3:30 PM'),
        }),
      })
    );
  });

  it('stays on focus and shows the permission denied reminder toast', async () => {
    jest.spyOn(EntryRitualDataModule, 'scheduleEntryRitualReminder').mockResolvedValue({ status: 'denied' });

    const curriculo = getDeckById('curriculo', 'pt-BR');
    const portfolio = getDeckById('portfolio', 'pt-BR');
    const linkedin = getDeckById('linkedin', 'pt-BR');

    if (!curriculo || !portfolio || !linkedin) {
      throw new Error('Expected all decks to exist for reminder failure test setup.');
    }

    await initDeckState('curriculo');
    await initDeckState('portfolio');
    await initDeckState('linkedin');
    await saveResponse('curriculo', curriculo.cards[0].id, 'preciso-melhorar');
    await markDeckCompleted('curriculo');

    const { getByTestId, queryByTestId, getByText } = render(
      <ImprovementCollectionScreen
        navigation={navigation as never}
        route={{ key: 'EntryRitual', name: 'EntryRitual' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('entry-ritual-pre-reveal')).toBeTruthy());
    fireEvent.press(getByTestId('entry-ritual-pre-reveal'));
    await waitFor(() => expect(getByTestId('entry-ritual-focus-surface')).toBeTruthy());

    fireEvent.press(getByTestId('entry-ritual-remind-later'));

    await waitFor(() => expect(getByTestId('entry-ritual-reminder-failure-toast')).toBeTruthy());
    expect(getByText(translations['pt-BR']['entryRitual.reminder.failure.denied'])).toBeTruthy();
    expect(queryByTestId('entry-ritual-focus-surface')).toBeTruthy();
    expect(navigation.replace).not.toHaveBeenCalled();
  });

  it('shows unsupported and no-time-left reminder toasts without exiting focus', async () => {
    jest
      .spyOn(EntryRitualDataModule, 'scheduleEntryRitualReminder')
      .mockResolvedValueOnce({ status: 'unsupported' })
      .mockResolvedValueOnce({ status: 'no-time-left' });

    const curriculo = getDeckById('curriculo', 'pt-BR');
    const portfolio = getDeckById('portfolio', 'pt-BR');
    const linkedin = getDeckById('linkedin', 'pt-BR');

    if (!curriculo || !portfolio || !linkedin) {
      throw new Error('Expected all decks to exist for reminder failure variants test setup.');
    }

    await initDeckState('curriculo');
    await initDeckState('portfolio');
    await initDeckState('linkedin');
    await saveResponse('curriculo', curriculo.cards[0].id, 'preciso-melhorar');
    await markDeckCompleted('curriculo');

    const { getByTestId, getByText } = render(
      <ImprovementCollectionScreen
        navigation={navigation as never}
        route={{ key: 'EntryRitual', name: 'EntryRitual' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('entry-ritual-pre-reveal')).toBeTruthy());
    fireEvent.press(getByTestId('entry-ritual-pre-reveal'));
    await waitFor(() => expect(getByTestId('entry-ritual-focus-surface')).toBeTruthy());

    fireEvent.press(getByTestId('entry-ritual-remind-later'));
    await waitFor(() => expect(getByText(translations['pt-BR']['entryRitual.reminder.failure.unsupported'])).toBeTruthy());
    expect(navigation.replace).not.toHaveBeenCalled();

    fireEvent.press(getByTestId('entry-ritual-remind-later'));
    await waitFor(() => expect(getByText(translations['pt-BR']['entryRitual.reminder.failure.noTimeLeft'])).toBeTruthy());
    expect(navigation.replace).not.toHaveBeenCalled();
  });

  it('shows the no-focus state after unlock when no eligible recommendation remains', async () => {
    await saveEntryRitualStoredState({
      unlockedAt: 1,
      rememberedLastStarted: null,
      dailyFocusLock: null,
      focusReminder: null,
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
          tituloAcao: deck.cards[0].tituloAcao,
          dica: deck.cards[0].dica,
          passos: deck.cards[0].passos,
        },
      },
      focusReminder: {
        notificationId: 'existing-reminder-id',
        scheduledFor: Date.now() + 10 * 60 * 1000,
        lock: {
          dayKey,
          deckId: 'curriculo',
          cardId: deck.cards[0].id,
        },
      },
    });

    const { getByTestId, getByText, queryByText } = render(
      <ImprovementCollectionScreen
        navigation={navigation as never}
        route={{ key: 'EntryRitual', name: 'EntryRitual' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('entry-ritual-state-completion')).toBeTruthy());
    expect(getByTestId('entry-ritual-progress-header')).toBeTruthy();
    expect(getByTestId('entry-ritual-completion-archived-card')).toBeTruthy();
    expect(getByText(translations['pt-BR']['entryRitual.completion.body'])).toBeTruthy();
    expect(queryByText(deck.cards[0].affirmacao)).toBeNull();

    const curriculoFillStyle = StyleSheet.flatten(
      getByTestId('entry-ritual-progress-segment-fill-curriculo').props.style
    );
    expect(Number.parseFloat(curriculoFillStyle.width)).toBeCloseTo((1 / deck.cards.length) * 100, 4);
  });

  it('writes ja-fiz and shows the completion outcome when completed is chosen from the revealed focus', async () => {
    const curriculo = getDeckById('curriculo', 'pt-BR');
    const portfolio = getDeckById('portfolio', 'pt-BR');
    const linkedin = getDeckById('linkedin', 'pt-BR');

    if (!curriculo || !portfolio || !linkedin) {
      throw new Error('Expected all decks to exist for completed-action test setup.');
    }

    await initDeckState('curriculo');
    await initDeckState('portfolio');
    await initDeckState('linkedin');
    await saveResponse('curriculo', curriculo.cards[0].id, 'preciso-melhorar');
    await markDeckCompleted('curriculo');

    const { getByTestId, getByText, queryByText } = render(
      <ImprovementCollectionScreen
        navigation={navigation as never}
        route={{ key: 'EntryRitual', name: 'EntryRitual' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('entry-ritual-pre-reveal')).toBeTruthy());
    fireEvent.press(getByTestId('entry-ritual-pre-reveal'));
    await waitFor(() => expect(getByTestId('entry-ritual-focus-surface')).toBeTruthy());
    expect(getByText(curriculo.cards[0].tituloAcao)).toBeTruthy();
    expect(queryByText(curriculo.cards[0].affirmacao)).toBeNull();

    fireEvent.press(getByTestId('entry-ritual-completed'));

    await waitFor(() => expect(getByTestId('entry-ritual-state-completion')).toBeTruthy());
    expect(triggerSonicFeedback).toHaveBeenCalledWith('focus-complete');
    expect(getByTestId('entry-ritual-progress-header')).toBeTruthy();
    expect(getByTestId('entry-ritual-completion-archived-card')).toBeTruthy();
    expect(getByText(translations['pt-BR']['entryRitual.completion.body'])).toBeTruthy();
    expect(queryByText(curriculo.cards[0].affirmacao)).toBeNull();
    expect(navigation.replace).not.toHaveBeenCalled();

    const curriculoFillStyle = StyleSheet.flatten(
      getByTestId('entry-ritual-progress-segment-fill-curriculo').props.style
    );
    expect(Number.parseFloat(curriculoFillStyle.width)).toBeCloseTo((1 / curriculo.cards.length) * 100, 4);

    const deckState = await loadDeckState('curriculo');
    expect(deckState?.answers[curriculo.cards[0].id]?.response).toBe('ja-fiz');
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
        status: 'pre-reveal',
        hasUnlocked: true,
        eligibleCount: 1,
        selectedItem: null,
        activeReminder: null,
      });

    const { getByTestId, getByText } = render(
      <ImprovementCollectionScreen
        navigation={navigation as never}
        route={{ key: 'EntryRitual', name: 'EntryRitual' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('entry-ritual-state-error')).toBeTruthy());

    fireEvent.press(getByText(translations['pt-BR']['common.tryAgain']));

    await waitFor(() => expect(getByTestId('entry-ritual-pre-reveal')).toBeTruthy());
  });
});
