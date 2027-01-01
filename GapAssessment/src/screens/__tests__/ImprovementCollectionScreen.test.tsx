import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { act, fireEvent, render, waitFor } from '@testing-library/react-native';

import { ImprovementCollectionScreen } from '../ImprovementCollectionScreen';
import { getDeckById } from '../../data/decks';
import * as LocaleContextModule from '../../i18n/LocaleContext';
import { DEFAULT_LOCALE, type Locale } from '../../i18n/types';
import { translations } from '../../i18n/translations';
import * as FocusLensDataModule from '../focusLensData';
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference';
import { triggerSonicFeedback } from '../../utils/sonicFeedback';
import { initDeckState, loadDeckState, markDeckCompleted, saveResponse } from '../../storage/deckStorage';
import { getLocalDayKey, saveFocusLensStoredState } from '../../storage/focusLensStorage';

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

function getProgressSegmentFillRatio(style: unknown): number {
  const flattened = StyleSheet.flatten(style as StyleProp<ViewStyle>);

  if (typeof flattened?.width === 'string' && flattened.width.endsWith('%')) {
    return Number.parseFloat(flattened.width) / 100;
  }

  const transform = flattened?.transform;
  if (Array.isArray(transform)) {
    const scaleXEntry = transform.find(
      (entry): entry is { scaleX: number } =>
        typeof entry === 'object' && entry !== null && 'scaleX' in entry && typeof entry.scaleX === 'number',
    );

    if (scaleXEntry) {
      return scaleXEntry.scaleX;
    }
  }

  return 0;
}

const COMPLETION_SEGMENT_FILL_MS = 640;
const COMPLETION_LONG_WAIT_MS = 8000;

const POST_COMPLETION_PRE_REVEAL_SNAPSHOT: FocusLensDataModule.FocusLensSnapshot = {
  status: 'pre-reveal',
  hasUnlocked: true,
  eligibleCount: 1,
  selectedItem: null,
  activeReminder: null,
};

/** The completion screen stays until its button is tapped. */
async function pressNextFocus(getByTestId: ReturnType<typeof render>['getByTestId']) {
  await act(async () => {
    fireEvent.press(getByTestId('focus-lens-completion-action'));
    jest.advanceTimersByTime(500);
    await Promise.resolve();
  });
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
    jest.useRealTimers();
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
        route={{ key: 'FocusLens', name: 'FocusLens' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('focus-lens-state-locked')).toBeTruthy());
    expect(queryByTestId('focus-lens-progress-header')).toBeNull();
    expect(getByText(translations['pt-BR']['focusLens.locked.title'])).toBeTruthy();
    expect(getByText(translations['pt-BR']['focusLens.locked.body'])).toBeTruthy();
  });

  it('shows the named progress rail above the facedown card', async () => {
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

    const { getByTestId, getByText } = render(
      <ImprovementCollectionScreen
        navigation={navigation as never}
        route={{ key: 'FocusLens', name: 'FocusLens' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('focus-lens-pre-reveal')).toBeTruthy());
    expect(getByTestId('focus-lens-progress-header')).toBeTruthy();
    expect(getByText(portfolio.title)).toBeTruthy();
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
        route={{ key: 'FocusLens', name: 'FocusLens' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('focus-lens-pre-reveal')).toBeTruthy());
    expect(getByTestId('focus-lens-stack-back')).toBeTruthy();
    expect(getByTestId('focus-lens-stack-front')).toBeTruthy();

    fireEvent.press(getByTestId('focus-lens-pre-reveal'));

    // The reveal takes 950 ms once its layers are on screen.
    await waitFor(() => expect(getByTestId('focus-lens-focus-surface')).toBeTruthy(), { timeout: 2000 });
    expect(triggerSonicFeedback).toHaveBeenCalledWith('ritual-reveal');
    expect(getByTestId('focus-lens-stack-back')).toBeTruthy();
    expect(getByTestId(`focus-lens-focus-${curriculo.cards[0].id}`)).toBeTruthy();
    expect(getByText(curriculo.cards[0].tituloAcao)).toBeTruthy();
    expect(queryByText(curriculo.cards[0].affirmacao)).toBeNull();

    const focusScrollView = getByTestId('focus-lens-scroll-view');
    const focusScrollTestIds = focusScrollView
      .findAll((node: { props?: { testID?: unknown } }) => typeof node.props?.testID === 'string')
      .map((node: { props?: { testID?: unknown } }) => node.props?.testID as string);
    expect(focusScrollTestIds).toContain('focus-lens-focus-surface');
    // The actions stay outside the scroll, above the bottom toggle.
    expect(focusScrollTestIds).not.toContain('focus-lens-completed');
    expect(getByTestId('focus-lens-remind-later')).toBeTruthy();
    expect(getByTestId('focus-lens-completed')).toBeTruthy();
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
        route={{ key: 'FocusLens', name: 'FocusLens' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('focus-lens-pre-reveal')).toBeTruthy());

    fireEvent.press(getByTestId('focus-lens-pre-reveal'));
    // Cinematic reveal waits 800ms (flip) + 150ms (flipExit) before transitioning state.
    await waitFor(() => expect(getByTestId('focus-lens-focus-surface')).toBeTruthy(), { timeout: 3000 });
  });

  it('returns to the deck catalog on later after reveal and resumes the same focus later that day', async () => {
    // Noon, so the day cannot change while the test runs.
    jest.useFakeTimers();
    jest.setSystemTime(new Date(2026, 5, 9, 12, 0, 0));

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
        route={{ key: 'FocusLens', name: 'FocusLens' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('focus-lens-pre-reveal')).toBeTruthy());
    fireEvent.press(getByTestId('focus-lens-pre-reveal'));
    // The reveal takes 950 ms once its layers are on screen.
    await waitFor(() => expect(getByTestId('focus-lens-focus-surface')).toBeTruthy(), { timeout: 2000 });
    expect(getByTestId('focus-lens-daily-lock-countdown')).toBeTruthy();
    expect(getByText(curriculo.cards[0].tituloAcao)).toBeTruthy();
    expect(queryByText(curriculo.cards[0].affirmacao)).toBeNull();
    fireEvent.press(getByTestId('focus-lens-remind-later'));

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
        route={{ key: 'FocusLens', name: 'FocusLens' } as never}
      />
    );

    await waitFor(() => expect(resumed.getByTestId('focus-lens-focus-surface')).toBeTruthy());
    expect(resumed.getByTestId('focus-lens-daily-lock-countdown')).toBeTruthy();
    expect(resumed.getByTestId('focus-lens-focus-reminder-hint')).toBeTruthy();
    expect(resumed.getByTestId(`focus-lens-focus-${curriculo.cards[0].id}`)).toBeTruthy();
    expect(resumed.getByText(curriculo.cards[0].tituloAcao)).toBeTruthy();
    expect(resumed.queryByText(curriculo.cards[0].affirmacao)).toBeNull();
    jest.useRealTimers();
  });

  it('shows an em dash at the midnight boundary before transitioning to the next state', async () => {
    jest.useFakeTimers();
    // Local time, so the midnight boundary holds in any time zone.
    jest.setSystemTime(new Date(2026, 5, 9, 23, 59, 59, 500));

    const curriculo = getDeckById('curriculo', 'pt-BR');

    if (!curriculo) {
      throw new Error('Expected curriculo deck to exist for midnight transition test.');
    }

    await initDeckState('curriculo');
    await saveResponse('curriculo', curriculo.cards[0].id, 'preciso-melhorar');
    await markDeckCompleted('curriculo');

    const dayKey = getLocalDayKey(Date.now());
    await saveFocusLensStoredState({
      unlockedAt: 1,
      rememberedLastStarted: {
        deckId: 'curriculo',
        cardId: curriculo.cards[0].id,
        dayKey,
      },
      dailyFocusLock: {
        dayKey,
        item: {
          deckId: 'curriculo',
          deckTitle: curriculo.title,
          cardId: curriculo.cards[0].id,
          tituloAcao: curriculo.cards[0].tituloAcao,
          dica: curriculo.cards[0].dica,
          passos: curriculo.cards[0].passos,
        },
      },
      focusReminder: null,
    });

    const { getByTestId, getByText, queryByTestId } = render(
      <ImprovementCollectionScreen
        navigation={navigation as never}
        route={{ key: 'FocusLens', name: 'FocusLens' } as never}
      />
    );

    // The reveal takes 950 ms once its layers are on screen.
    await waitFor(() => expect(getByTestId('focus-lens-focus-surface')).toBeTruthy(), { timeout: 2000 });
    expect(getByTestId('focus-lens-daily-lock-countdown')).toBeTruthy();

    await act(async () => {
      jest.advanceTimersByTime(1000);
    });

    expect(getByTestId('focus-lens-focus-surface')).toBeTruthy();
    expect(getByText('Você ainda tem — para avançar no seu foco')).toBeTruthy();

    await act(async () => {
      jest.advanceTimersByTime(800);
    });

    await waitFor(() => expect(queryByTestId('focus-lens-focus-surface')).toBeNull());
    await waitFor(() => expect(getByTestId('focus-lens-pre-reveal')).toBeTruthy());

    jest.useRealTimers();
  });

  it('passes a time-specific reminder success toast to Deck Catalog after scheduling', async () => {
    jest.spyOn(FocusLensDataModule, 'scheduleFocusLensReminderForActiveLock').mockResolvedValue({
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
        route={{ key: 'FocusLens', name: 'FocusLens' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('focus-lens-pre-reveal')).toBeTruthy());
    fireEvent.press(getByTestId('focus-lens-pre-reveal'));
    // The reveal takes 950 ms once its layers are on screen.
    await waitFor(() => expect(getByTestId('focus-lens-focus-surface')).toBeTruthy(), { timeout: 2000 });

    fireEvent.press(getByTestId('focus-lens-remind-later'));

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
    jest.spyOn(FocusLensDataModule, 'scheduleFocusLensReminderForActiveLock').mockResolvedValue({ status: 'denied' });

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
        route={{ key: 'FocusLens', name: 'FocusLens' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('focus-lens-pre-reveal')).toBeTruthy());
    fireEvent.press(getByTestId('focus-lens-pre-reveal'));
    // The reveal takes 950 ms once its layers are on screen.
    await waitFor(() => expect(getByTestId('focus-lens-focus-surface')).toBeTruthy(), { timeout: 2000 });

    fireEvent.press(getByTestId('focus-lens-remind-later'));

    await waitFor(() => expect(getByTestId('focus-lens-reminder-failure-toast')).toBeTruthy());
    expect(getByText(translations['pt-BR']['focusLens.reminder.failure.denied'])).toBeTruthy();
    expect(queryByTestId('focus-lens-focus-surface')).toBeTruthy();
    expect(navigation.replace).not.toHaveBeenCalled();
  });

  it('shows unsupported and no-time-left reminder toasts without exiting focus', async () => {
    jest
      .spyOn(FocusLensDataModule, 'scheduleFocusLensReminderForActiveLock')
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
        route={{ key: 'FocusLens', name: 'FocusLens' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('focus-lens-pre-reveal')).toBeTruthy());
    fireEvent.press(getByTestId('focus-lens-pre-reveal'));
    // The reveal takes 950 ms once its layers are on screen.
    await waitFor(() => expect(getByTestId('focus-lens-focus-surface')).toBeTruthy(), { timeout: 2000 });

    fireEvent.press(getByTestId('focus-lens-remind-later'));
    await waitFor(() => expect(getByText(translations['pt-BR']['focusLens.reminder.failure.unsupported'])).toBeTruthy());
    expect(navigation.replace).not.toHaveBeenCalled();

    fireEvent.press(getByTestId('focus-lens-remind-later'));
    await waitFor(() => expect(getByText(translations['pt-BR']['focusLens.reminder.failure.noTimeLeft'])).toBeTruthy());
    expect(navigation.replace).not.toHaveBeenCalled();
  });

  it('shows the no-focus state after unlock when no eligible recommendation remains', async () => {
    await saveFocusLensStoredState({
      unlockedAt: 1,
      rememberedLastStarted: null,
      dailyFocusLock: null,
      focusReminder: null,
    });

    const { getByTestId, getByText } = render(
      <ImprovementCollectionScreen
        navigation={navigation as never}
        route={{ key: 'FocusLens', name: 'FocusLens' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('focus-lens-state-no-focus')).toBeTruthy());
    expect(getByText(translations['pt-BR']['focusLens.noFocus.body'])).toBeTruthy();
    expect(getByTestId('focus-lens-progress-header')).toBeTruthy();

    const scrollView = getByTestId('focus-lens-scroll-view');
    const orderedTestIds = scrollView
      .findAll((node: { props?: { testID?: unknown } }) => typeof node.props?.testID === 'string')
      .map((node: { props?: { testID?: unknown } }) => node.props?.testID as string);
    expect(orderedTestIds.indexOf('focus-lens-progress-header')).toBeLessThan(
      orderedTestIds.indexOf('focus-lens-state-no-focus')
    );
  });

  it('shows the completion state when saved progress clears the locked focus', async () => {
    jest.useFakeTimers();

    const deck = getDeckById('curriculo', 'pt-BR');

    if (!deck) {
      throw new Error('Expected curriculo deck to exist for completion test.');
    }

    await initDeckState('curriculo');
    await saveResponse('curriculo', deck.cards[0].id, 'ja-fiz');
    await saveResponse('curriculo', deck.cards[1].id, 'preciso-melhorar');

    const dayKey = getLocalDayKey(Date.now());
    await saveFocusLensStoredState({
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
        route={{ key: 'FocusLens', name: 'FocusLens' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('focus-lens-state-completion')).toBeTruthy());
    expect(getByTestId('focus-lens-progress-header')).toBeTruthy();
    expect(getByTestId('focus-lens-completion-archived-card')).toBeTruthy();
    expect(queryByText(deck.cards[0].affirmacao)).toBeNull();

    const scrollView = getByTestId('focus-lens-scroll-view');
    const orderedTestIds = scrollView
      .findAll((node: { props?: { testID?: unknown } }) => typeof node.props?.testID === 'string')
      .map((node: { props?: { testID?: unknown } }) => node.props?.testID as string);
    expect(orderedTestIds.indexOf('focus-lens-progress-header')).toBeLessThan(
      orderedTestIds.indexOf('focus-lens-state-completion')
    );

    expect(
      getProgressSegmentFillRatio(getByTestId('focus-lens-progress-segment-fill-curriculo').props.style)
    ).toBeCloseTo(1 / deck.cards.length, 4);

    const loadSpy = jest
      .spyOn(FocusLensDataModule, 'loadFocusLensSnapshot')
      .mockResolvedValue(POST_COMPLETION_PRE_REVEAL_SNAPSHOT);
    await pressNextFocus(getByTestId);

    await waitFor(() => expect(getByTestId('focus-lens-pre-reveal')).toBeTruthy());
    expect(navigation.replace).not.toHaveBeenCalled();

    jest.useRealTimers();
  });

  it('writes ja-fiz and shows the completion outcome when completed is chosen from the revealed focus', async () => {
    jest.useFakeTimers();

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
    await saveResponse('curriculo', curriculo.cards[1].id, 'preciso-melhorar');
    await markDeckCompleted('curriculo');

    const loadSpy = jest.spyOn(FocusLensDataModule, 'loadFocusLensSnapshot');

    const { getByTestId, getByText, queryByText } = render(
      <ImprovementCollectionScreen
        navigation={navigation as never}
        route={{ key: 'FocusLens', name: 'FocusLens' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('focus-lens-pre-reveal')).toBeTruthy());
    fireEvent.press(getByTestId('focus-lens-pre-reveal'));
    // The reveal takes 950 ms once its layers are on screen.
    await waitFor(() => expect(getByTestId('focus-lens-focus-surface')).toBeTruthy(), { timeout: 2000 });
    expect(getByText(curriculo.cards[0].tituloAcao)).toBeTruthy();
    expect(queryByText(curriculo.cards[0].affirmacao)).toBeNull();

    fireEvent.press(getByTestId('focus-lens-completed'));

    await waitFor(() => expect(getByTestId('focus-lens-state-completion')).toBeTruthy());
    expect(triggerSonicFeedback).toHaveBeenCalledWith('focus-complete');
    expect(getByTestId('focus-lens-progress-header')).toBeTruthy();
    expect(getByTestId('focus-lens-completion-archived-card')).toBeTruthy();
    expect(queryByText(curriculo.cards[0].affirmacao)).toBeNull();
    expect(navigation.replace).not.toHaveBeenCalled();

    expect(
      getProgressSegmentFillRatio(getByTestId('focus-lens-progress-segment-fill-curriculo').props.style)
    ).toBeCloseTo(1 / curriculo.cards.length, 4);

    const deckState = await loadDeckState('curriculo');
    expect(deckState?.answers[curriculo.cards[0].id]?.response).toBe('ja-fiz');

    loadSpy.mockResolvedValue(POST_COMPLETION_PRE_REVEAL_SNAPSHOT);
    await pressNextFocus(getByTestId);

    await waitFor(() => expect(getByTestId('focus-lens-pre-reveal')).toBeTruthy());
    expect(navigation.replace).not.toHaveBeenCalled();

    jest.useRealTimers();
  });

  it('animates completion progress segment fill when motion is enabled', async () => {
    jest.useFakeTimers();
    (useReducedMotionPreference as jest.Mock).mockReturnValue(false);

    const curriculo = getDeckById('curriculo', 'pt-BR');
    const portfolio = getDeckById('portfolio', 'pt-BR');
    const linkedin = getDeckById('linkedin', 'pt-BR');

    if (!curriculo || !portfolio || !linkedin) {
      throw new Error('Expected all decks to exist for completion segment animation test setup.');
    }

    await initDeckState('curriculo');
    await initDeckState('portfolio');
    await initDeckState('linkedin');
    await saveResponse('curriculo', curriculo.cards[0].id, 'preciso-melhorar');
    await markDeckCompleted('curriculo');

    const { getByTestId } = render(
      <ImprovementCollectionScreen
        navigation={navigation as never}
        route={{ key: 'FocusLens', name: 'FocusLens' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('focus-lens-pre-reveal')).toBeTruthy());
    fireEvent.press(getByTestId('focus-lens-pre-reveal'));
    // The reveal takes 950 ms once its layers are on screen.
    await waitFor(() => expect(getByTestId('focus-lens-focus-surface')).toBeTruthy(), { timeout: 2000 });
    fireEvent.press(getByTestId('focus-lens-completed'));

    await waitFor(() => expect(getByTestId('focus-lens-state-completion')).toBeTruthy());
    expect(getByTestId('focus-lens-progress-segment-pulse-curriculo')).toBeTruthy();
    expect(getByTestId('focus-lens-progress-segment-glow-curriculo')).toBeTruthy();

    await act(async () => {
      jest.advanceTimersByTime(COMPLETION_SEGMENT_FILL_MS);
      await Promise.resolve();
    });

    expect(getByTestId('focus-lens-state-completion')).toBeTruthy();
    expect(getByTestId('focus-lens-progress-segment-pulse-curriculo')).toBeTruthy();

    jest.useRealTimers();
  });

  it('skips completion progress pulse overlay when reduced motion is enabled', async () => {
    jest.useFakeTimers();
    (useReducedMotionPreference as jest.Mock).mockReturnValue(true);

    const curriculo = getDeckById('curriculo', 'pt-BR');
    const portfolio = getDeckById('portfolio', 'pt-BR');
    const linkedin = getDeckById('linkedin', 'pt-BR');

    if (!curriculo || !portfolio || !linkedin) {
      throw new Error('Expected all decks to exist for reduced-motion completion segment test setup.');
    }

    await initDeckState('curriculo');
    await initDeckState('portfolio');
    await initDeckState('linkedin');
    await saveResponse('curriculo', curriculo.cards[0].id, 'preciso-melhorar');
    await markDeckCompleted('curriculo');

    const { getByTestId, queryByTestId } = render(
      <ImprovementCollectionScreen
        navigation={navigation as never}
        route={{ key: 'FocusLens', name: 'FocusLens' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('focus-lens-pre-reveal')).toBeTruthy());
    fireEvent.press(getByTestId('focus-lens-pre-reveal'));
    // The reveal takes 950 ms once its layers are on screen.
    await waitFor(() => expect(getByTestId('focus-lens-focus-surface')).toBeTruthy(), { timeout: 2000 });
    fireEvent.press(getByTestId('focus-lens-completed'));

    await waitFor(() => expect(getByTestId('focus-lens-state-completion')).toBeTruthy());
    expect(queryByTestId('focus-lens-progress-segment-pulse-curriculo')).toBeNull();
    expect(queryByTestId('focus-lens-progress-segment-glow-curriculo')).toBeNull();
    expect(
      getProgressSegmentFillRatio(getByTestId('focus-lens-progress-segment-fill-curriculo').props.style)
    ).toBeCloseTo(1 / curriculo.cards.length, 4);

    jest.useRealTimers();
  });

  it('keeps focus visible during handoff and lands on completion without ritual-only flash', async () => {
    (useReducedMotionPreference as jest.Mock).mockReturnValue(false);

    const curriculo = getDeckById('curriculo', 'pt-BR');

    if (!curriculo) {
      throw new Error('Expected curriculo deck to exist for handoff overlap test.');
    }

    await initDeckState('curriculo');
    await saveResponse('curriculo', curriculo.cards[0].id, 'preciso-melhorar');
    await markDeckCompleted('curriculo');

    const dayKey = getLocalDayKey(Date.now());
    await saveFocusLensStoredState({
      unlockedAt: 1,
      rememberedLastStarted: {
        deckId: 'curriculo',
        cardId: curriculo.cards[0].id,
        dayKey,
      },
      dailyFocusLock: {
        dayKey,
        item: {
          deckId: 'curriculo',
          deckTitle: curriculo.title,
          cardId: curriculo.cards[0].id,
          tituloAcao: curriculo.cards[0].tituloAcao,
          dica: curriculo.cards[0].dica,
          passos: curriculo.cards[0].passos,
        },
      },
      focusReminder: null,
    });

    let resolveComplete!: (value: FocusLensDataModule.FocusLensSnapshot) => void;
    const completeDeferred = new Promise<FocusLensDataModule.FocusLensSnapshot>((resolve) => {
      resolveComplete = resolve;
    });
    jest.spyOn(FocusLensDataModule, 'completeFocusLens').mockReturnValue(completeDeferred);

    const { getByTestId, queryByTestId } = render(
      <ImprovementCollectionScreen
        navigation={navigation as never}
        route={{ key: 'FocusLens', name: 'FocusLens' } as never}
      />
    );

    // The reveal takes 950 ms once its layers are on screen.
    await waitFor(() => expect(getByTestId('focus-lens-focus-surface')).toBeTruthy(), { timeout: 2000 });
    expect(queryByTestId('focus-lens-progress-header')).toBeNull();

    fireEvent.press(getByTestId('focus-lens-completed'));

    await act(async () => {
      await Promise.resolve();
    });
    expect(queryByTestId('focus-lens-state-completion')).toBeNull();
    expect(getByTestId('focus-lens-focus-surface')).toBeTruthy();
    expect(queryByTestId('focus-lens-progress-header')).toBeNull();

    const completionSnapshot: FocusLensDataModule.FocusLensSnapshot = {
      status: 'completion',
      hasUnlocked: true,
      eligibleCount: 1,
      selectedItem: {
        deckId: 'curriculo',
        deckTitle: curriculo.title,
        cardId: curriculo.cards[0].id,
        tituloAcao: curriculo.cards[0].tituloAcao,
        dica: curriculo.cards[0].dica,
        passos: curriculo.cards[0].passos,
      },
      activeReminder: null,
    };

    await act(async () => {
      resolveComplete(completionSnapshot);
      await Promise.resolve();
    });

    await waitFor(() => expect(getByTestId('focus-lens-state-completion')).toBeTruthy());
    expect(getByTestId('focus-lens-progress-header')).toBeTruthy();
    await waitFor(() => expect(queryByTestId('focus-lens-focus-surface')).toBeNull(), { timeout: 3000 });
  });

  it('keeps completion stable in preview route without auto-reload', async () => {
    jest.useFakeTimers();
    const loadSpy = jest.spyOn(FocusLensDataModule, 'loadFocusLensSnapshot');

    const { getByTestId } = render(
      <ImprovementCollectionScreen
        navigation={navigation as never}
        route={{
          key: 'FocusLensPreview',
          name: 'FocusLensPreview',
          params: { state: 'completion' },
        } as never}
      />
    );

    await waitFor(() => expect(getByTestId('focus-lens-state-completion')).toBeTruthy());

    await act(async () => {
      jest.advanceTimersByTime(COMPLETION_LONG_WAIT_MS);
      await Promise.resolve();
    });

    expect(getByTestId('focus-lens-state-completion')).toBeTruthy();
    expect(loadSpy).not.toHaveBeenCalled();
    expect(navigation.replace).not.toHaveBeenCalled();

    jest.useRealTimers();
  });

  it('shows pre-reveal during completion dismiss enter while action is still pending', async () => {
    jest.useFakeTimers();
    (useReducedMotionPreference as jest.Mock).mockReturnValue(false);

    const curriculo = getDeckById('curriculo', 'pt-BR');
    const portfolio = getDeckById('portfolio', 'pt-BR');
    const linkedin = getDeckById('linkedin', 'pt-BR');

    if (!curriculo || !portfolio || !linkedin) {
      throw new Error('Expected all decks to exist for completion dismiss enter test setup.');
    }

    await initDeckState('curriculo');
    await initDeckState('portfolio');
    await initDeckState('linkedin');
    await saveResponse('curriculo', curriculo.cards[0].id, 'preciso-melhorar');
    await saveResponse('curriculo', curriculo.cards[1].id, 'preciso-melhorar');
    await markDeckCompleted('curriculo');

    const { getByTestId, queryByTestId } = render(
      <ImprovementCollectionScreen
        navigation={navigation as never}
        route={{ key: 'FocusLens', name: 'FocusLens' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('focus-lens-pre-reveal')).toBeTruthy());
    fireEvent.press(getByTestId('focus-lens-pre-reveal'));

    await act(async () => {
      jest.advanceTimersByTime(1000);
      await Promise.resolve();
    });

    // The reveal takes 950 ms once its layers are on screen.
    await waitFor(() => expect(getByTestId('focus-lens-focus-surface')).toBeTruthy(), { timeout: 2000 });
    fireEvent.press(getByTestId('focus-lens-completed'));

    await act(async () => {
      jest.advanceTimersByTime(500);
      await Promise.resolve();
    });

    await waitFor(() => expect(getByTestId('focus-lens-state-completion')).toBeTruthy());

    jest
      .spyOn(FocusLensDataModule, 'loadFocusLensSnapshot')
      .mockResolvedValue(POST_COMPLETION_PRE_REVEAL_SNAPSHOT);

    await pressNextFocus(getByTestId);

    await act(async () => {
      jest.advanceTimersByTime(220);
      await Promise.resolve();
    });

    expect(queryByTestId('focus-lens-state-completion')).toBeNull();
    expect(getByTestId('focus-lens-pre-reveal')).toBeTruthy();
    expect(getByTestId('focus-lens-stack-front')).toBeTruthy();

    jest.useRealTimers();
  });

  it('keeps pre-reveal facedown card fully visible after completion dismiss settles', async () => {
    jest.useFakeTimers();

    const curriculo = getDeckById('curriculo', 'pt-BR');
    const portfolio = getDeckById('portfolio', 'pt-BR');
    const linkedin = getDeckById('linkedin', 'pt-BR');

    if (!curriculo || !portfolio || !linkedin) {
      throw new Error('Expected all decks to exist for post-dismiss visibility test setup.');
    }

    await initDeckState('curriculo');
    await initDeckState('portfolio');
    await initDeckState('linkedin');
    await saveResponse('curriculo', curriculo.cards[0].id, 'preciso-melhorar');
    await saveResponse('curriculo', curriculo.cards[1].id, 'preciso-melhorar');
    await markDeckCompleted('curriculo');

    const { getByTestId } = render(
      <ImprovementCollectionScreen
        navigation={navigation as never}
        route={{ key: 'FocusLens', name: 'FocusLens' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('focus-lens-pre-reveal')).toBeTruthy());
    fireEvent.press(getByTestId('focus-lens-pre-reveal'));
    // The reveal takes 950 ms once its layers are on screen.
    await waitFor(() => expect(getByTestId('focus-lens-focus-surface')).toBeTruthy(), { timeout: 2000 });
    fireEvent.press(getByTestId('focus-lens-completed'));
    await waitFor(() => expect(getByTestId('focus-lens-state-completion')).toBeTruthy());

    jest
      .spyOn(FocusLensDataModule, 'loadFocusLensSnapshot')
      .mockResolvedValue(POST_COMPLETION_PRE_REVEAL_SNAPSHOT);

    await pressNextFocus(getByTestId);

    await act(async () => {
      jest.advanceTimersByTime(500);
      await Promise.resolve();
    });

    await waitFor(() => expect(getByTestId('focus-lens-pre-reveal')).toBeTruthy());
    expect(getByTestId('focus-lens-stack-front')).toBeTruthy();
    expect(getByTestId('focus-lens-stack-back')).toBeTruthy();

    jest.useRealTimers();
  });

  it('keeps pre-reveal facedown card fully visible after completion dismiss with motion enabled', async () => {
    jest.useFakeTimers();
    (useReducedMotionPreference as jest.Mock).mockReturnValue(false);

    const curriculo = getDeckById('curriculo', 'pt-BR');
    const portfolio = getDeckById('portfolio', 'pt-BR');
    const linkedin = getDeckById('linkedin', 'pt-BR');

    if (!curriculo || !portfolio || !linkedin) {
      throw new Error('Expected all decks to exist for motion-enabled post-dismiss visibility test setup.');
    }

    await initDeckState('curriculo');
    await initDeckState('portfolio');
    await initDeckState('linkedin');
    await saveResponse('curriculo', curriculo.cards[0].id, 'preciso-melhorar');
    await saveResponse('curriculo', curriculo.cards[1].id, 'preciso-melhorar');
    await markDeckCompleted('curriculo');

    const { getByTestId } = render(
      <ImprovementCollectionScreen
        navigation={navigation as never}
        route={{ key: 'FocusLens', name: 'FocusLens' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('focus-lens-pre-reveal')).toBeTruthy());
    fireEvent.press(getByTestId('focus-lens-pre-reveal'));
    // The reveal takes 950 ms once its layers are on screen.
    await waitFor(() => expect(getByTestId('focus-lens-focus-surface')).toBeTruthy(), { timeout: 2000 });
    fireEvent.press(getByTestId('focus-lens-completed'));
    await waitFor(() => expect(getByTestId('focus-lens-state-completion')).toBeTruthy());

    jest
      .spyOn(FocusLensDataModule, 'loadFocusLensSnapshot')
      .mockResolvedValue(POST_COMPLETION_PRE_REVEAL_SNAPSHOT);

    await pressNextFocus(getByTestId);

    await act(async () => {
      jest.advanceTimersByTime(220);
      await Promise.resolve();
    });

    await waitFor(() => expect(getByTestId('focus-lens-pre-reveal')).toBeTruthy());
    expect(getByTestId('focus-lens-stack-front')).toBeTruthy();
    expect(getByTestId('focus-lens-stack-back')).toBeTruthy();

    jest.useRealTimers();
  });

  it('waits on the completion screen and sends the last focus back to the start', async () => {
    jest.useFakeTimers();

    const curriculo = getDeckById('curriculo', 'pt-BR');

    if (!curriculo) {
      throw new Error('Expected curriculo deck to exist for last focus test.');
    }

    await initDeckState('curriculo');
    await saveResponse('curriculo', curriculo.cards[0].id, 'preciso-melhorar');
    await markDeckCompleted('curriculo');

    const { getByTestId, getByText, queryByText } = render(
      <ImprovementCollectionScreen
        navigation={navigation as never}
        route={{ key: 'FocusLens', name: 'FocusLens' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('focus-lens-pre-reveal')).toBeTruthy());
    fireEvent.press(getByTestId('focus-lens-pre-reveal'));
    await waitFor(() => expect(getByTestId('focus-lens-focus-surface')).toBeTruthy(), { timeout: 2000 });
    fireEvent.press(getByTestId('focus-lens-completed'));
    await waitFor(() => expect(getByTestId('focus-lens-state-completion')).toBeTruthy());

    await act(async () => {
      jest.advanceTimersByTime(COMPLETION_LONG_WAIT_MS);
      await Promise.resolve();
    });

    expect(getByTestId('focus-lens-state-completion')).toBeTruthy();
    expect(getByText('Tudo o que você marcou está resolvido.')).toBeTruthy();
    expect(queryByText('Ver próximo foco')).toBeNull();

    fireEvent.press(getByTestId('focus-lens-completion-action'));
    expect(navigation.replace).toHaveBeenCalledWith('Home');

    jest.useRealTimers();
  });

  it('offers the next focus while another card is still flagged', async () => {
    const curriculo = getDeckById('curriculo', 'pt-BR');

    if (!curriculo) {
      throw new Error('Expected curriculo deck to exist for next focus test.');
    }

    await initDeckState('curriculo');
    await saveResponse('curriculo', curriculo.cards[0].id, 'preciso-melhorar');
    await saveResponse('curriculo', curriculo.cards[1].id, 'preciso-melhorar');
    await markDeckCompleted('curriculo');

    const { getByTestId, getByText } = render(
      <ImprovementCollectionScreen
        navigation={navigation as never}
        route={{ key: 'FocusLens', name: 'FocusLens' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('focus-lens-pre-reveal')).toBeTruthy());
    fireEvent.press(getByTestId('focus-lens-pre-reveal'));
    await waitFor(() => expect(getByTestId('focus-lens-focus-surface')).toBeTruthy(), { timeout: 2000 });
    fireEvent.press(getByTestId('focus-lens-completed'));
    await waitFor(() => expect(getByTestId('focus-lens-state-completion')).toBeTruthy());

    expect(getByText('Um ponto a menos no seu currículo.')).toBeTruthy();
    expect(getByText('Ver próximo foco')).toBeTruthy();
  });

  it('renders a recoverable error state and retries successfully', async () => {
    const deck = getDeckById('curriculo', 'pt-BR');

    if (!deck) {
      throw new Error('Expected curriculo deck to exist for retry test.');
    }

    jest
      .spyOn(FocusLensDataModule, 'loadFocusLensSnapshot')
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
        route={{ key: 'FocusLens', name: 'FocusLens' } as never}
      />
    );

    await waitFor(() => expect(getByTestId('focus-lens-state-error')).toBeTruthy());

    fireEvent.press(getByText(translations['pt-BR']['common.tryAgain']));

    await waitFor(() => expect(getByTestId('focus-lens-pre-reveal')).toBeTruthy());
  });
});
