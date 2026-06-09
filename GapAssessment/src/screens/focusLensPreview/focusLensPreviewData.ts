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

const FOCUS_ITEM = {
  deckId: 'curriculo',
  deckTitle: 'Currículo',
  cardId: 'curriculo-1',
  tituloAcao: 'Crie seu currículo no Word ou no Google Docs',
  dica: 'O que fica bonito no Canva, Figma, PowerPoint ou Photoshop vira uma bagunça quando os programas de RH (ATS, Applicant Tracking System) tentam ler.',
  passos: [
    'Exporte o conteúdo como texto simples',
    'Cole o conteúdo no Google Docs ou Word',
    'Aplique fontes simples, sem decorações',
    'Revise o arquivo final em PDF',
  ],
};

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

const mockData: Record<FocusLensRenderableStatus, MockSnapshotSet> = {
  'loading': {
    snapshot: {
      status: 'pre-reveal',
      hasUnlocked: true,
      eligibleCount: 5,
      selectedItem: null,
      activeReminder: null,
    },
    headerDeckProgress: DEFAULT_DECK_PROGRESS,
  },
  'error': {
    snapshot: {
      status: 'pre-reveal',
      hasUnlocked: true,
      eligibleCount: 5,
      selectedItem: null,
      activeReminder: null,
    },
    headerDeckProgress: DEFAULT_DECK_PROGRESS,
  },
  'locked': {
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
  'focus': {
    snapshot: {
      status: 'focus',
      hasUnlocked: true,
      eligibleCount: 5,
      selectedItem: FOCUS_ITEM,
      activeReminder: null,
    },
    headerDeckProgress: FOCUS_DECK_PROGRESS,
  },
  'completion': {
    snapshot: {
      status: 'completion',
      hasUnlocked: true,
      eligibleCount: 5,
      selectedItem: FOCUS_ITEM,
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

export function getFocusLensPreviewData(
  state: FocusLensRenderableStatus
): MockSnapshotSet {
  return mockData[state] ?? mockData['pre-reveal'];
}
