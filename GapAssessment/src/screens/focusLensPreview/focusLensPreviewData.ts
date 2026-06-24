import { getDeckById } from '../../data/decks';
import type { Locale } from '../../i18n/types';
import type { FocusLensItem } from '../../storage/focusLensStorage';
import type { FocusLensSnapshot } from '../focusLensData';
import type { FocusLensRenderableStatus } from '../focusLensData';

export type FocusLensDeckProgressSummary = {
  deckId: string;
  confirmed: number;
  total: number;
  progressRatio: number;
  isFullyConfirmed: boolean;
};

type MockSnapshotSet = {
  snapshot: FocusLensSnapshot;
  headerDeckProgress: FocusLensDeckProgressSummary[];
};

const FOCUS_DECK_ID = 'curriculo';
const FOCUS_CARD_ID = 'curriculo-1';

const DEFAULT_DECK_PROGRESS: FocusLensDeckProgressSummary[] = [
  { deckId: 'curriculo', confirmed: 3, total: 12, progressRatio: 0.25, isFullyConfirmed: false },
  { deckId: 'portfolio', confirmed: 5, total: 10, progressRatio: 0.5, isFullyConfirmed: false },
  { deckId: 'linkedin', confirmed: 8, total: 11, progressRatio: 0.73, isFullyConfirmed: false },
];

const COMPLETION_DECK_PROGRESS: FocusLensDeckProgressSummary[] = [
  { deckId: 'curriculo', confirmed: 4, total: 12, progressRatio: 0.33, isFullyConfirmed: false },
  { deckId: 'portfolio', confirmed: 5, total: 10, progressRatio: 0.5, isFullyConfirmed: false },
  { deckId: 'linkedin', confirmed: 8, total: 11, progressRatio: 0.73, isFullyConfirmed: false },
];

const FOCUS_DECK_PROGRESS: FocusLensDeckProgressSummary[] = [
  { deckId: 'curriculo', confirmed: 3, total: 12, progressRatio: 0.25, isFullyConfirmed: false },
  { deckId: 'portfolio', confirmed: 5, total: 10, progressRatio: 0.5, isFullyConfirmed: false },
  { deckId: 'linkedin', confirmed: 8, total: 11, progressRatio: 0.73, isFullyConfirmed: false },
];

const ALL_PROGRESS_COMPLETE: FocusLensDeckProgressSummary[] = [
  { deckId: 'curriculo', confirmed: 12, total: 12, progressRatio: 1, isFullyConfirmed: true },
  { deckId: 'portfolio', confirmed: 10, total: 10, progressRatio: 1, isFullyConfirmed: true },
  { deckId: 'linkedin', confirmed: 11, total: 11, progressRatio: 1, isFullyConfirmed: true },
];

function buildFocusItem(locale: Locale): FocusLensItem {
  const deck = getDeckById(FOCUS_DECK_ID, locale);
  const card = deck?.cards.find((entry) => entry.id === FOCUS_CARD_ID);

  if (!deck || !card) {
    throw new Error(`Missing Focus Lens preview card ${FOCUS_CARD_ID} for locale ${locale}`);
  }

  return {
    deckId: FOCUS_DECK_ID,
    deckTitle: deck.title,
    cardId: FOCUS_CARD_ID,
    tituloAcao: card.tituloAcao,
    dica: card.dica,
    passos: card.passos,
  };
}

function buildMockData(locale: Locale): Record<FocusLensRenderableStatus, MockSnapshotSet> {
  const focusItem = buildFocusItem(locale);

  return {
    loading: {
      snapshot: {
        status: 'pre-reveal',
        hasUnlocked: true,
        eligibleCount: 5,
        selectedItem: null,
        activeReminder: null,
      },
      headerDeckProgress: DEFAULT_DECK_PROGRESS,
    },
    error: {
      snapshot: {
        status: 'pre-reveal',
        hasUnlocked: true,
        eligibleCount: 5,
        selectedItem: null,
        activeReminder: null,
      },
      headerDeckProgress: DEFAULT_DECK_PROGRESS,
    },
    locked: {
      snapshot: {
        status: 'locked',
        hasUnlocked: false,
        eligibleCount: 5,
        selectedItem: null,
        activeReminder: null,
      },
      headerDeckProgress: DEFAULT_DECK_PROGRESS,
    },
    'pre-reveal': {
      snapshot: {
        status: 'pre-reveal',
        hasUnlocked: true,
        eligibleCount: 5,
        selectedItem: null,
        activeReminder: null,
      },
      headerDeckProgress: DEFAULT_DECK_PROGRESS,
    },
    focus: {
      snapshot: {
        status: 'focus',
        hasUnlocked: true,
        eligibleCount: 5,
        selectedItem: focusItem,
        activeReminder: null,
      },
      headerDeckProgress: FOCUS_DECK_PROGRESS,
    },
    completion: {
      snapshot: {
        status: 'completion',
        hasUnlocked: true,
        eligibleCount: 5,
        selectedItem: focusItem,
        activeReminder: null,
      },
      headerDeckProgress: COMPLETION_DECK_PROGRESS,
    },
    'no-focus': {
      snapshot: {
        status: 'no-focus',
        hasUnlocked: true,
        eligibleCount: 0,
        selectedItem: null,
        activeReminder: null,
      },
      headerDeckProgress: ALL_PROGRESS_COMPLETE,
    },
  };
}

export function getFocusLensPreviewData(
  state: FocusLensRenderableStatus,
  locale: Locale = 'pt-BR'
): MockSnapshotSet {
  const mockData = buildMockData(locale);
  return mockData[state] ?? mockData['pre-reveal'];
}
