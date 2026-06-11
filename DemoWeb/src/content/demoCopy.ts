import type { DemoLocale, DemoThemeId } from '@/lib/demoTypes';

type DemoCopy = {
  appName: string;
  introTitle: string;
  introBody: string;
  introPrimary: string;
  introDeckPreviewTitle: string;
  introDeckPreview: Record<DemoThemeId, [string, string]>;
  deckTitle: string;
  cardsLabel: string;
  languageLabel: string;
  sorting: string;
  decisionYes: string;
  decisionNo: string;
  reviewTopTitle: string;
  reviewMainTitle: (count: number) => string;
  reviewSubtitle: string;
  openFocusLens: string;
  focusLensTitle: string;
  focusLensBody: string;
  focusLensAction: string;
  restart: string;
  flaggedCtaTitle: string;
  flaggedCtaBody: string;
  flaggedCtaPrimary: string;
  noGapCtaTitle: string;
  noGapCtaBody: string;
  noGapCtaPrimary: string;
  sectionLabels: Record<DemoThemeId, string>;
};

export const DEMO_COPY: Record<DemoLocale, DemoCopy> = {
  en: {
    appName: 'MAGI Decks',
    introTitle: 'Find what to fix before the next application',
    introBody:
      'Run six fast checks across your resume, portfolio, and LinkedIn, then leave with one clear next step.',
    introPrimary: 'Start demo',
    introDeckPreviewTitle: 'This quick scan checks',
    introDeckPreview: {
      curriculo: ['Role clarity', 'Recent proof'],
      portfolio: ['Project context', 'Relevance'],
      linkedin: ['Positioning', 'Visible proof'],
    },
    deckTitle: 'Job-Search Materials Snapshot',
    cardsLabel: '6 cards',
    languageLabel: 'Language',
    sorting: 'Sorting your answers...',
    decisionYes: 'Already done',
    decisionNo: 'Needs work',
    reviewTopTitle: 'Review Summary',
    reviewMainTitle: (count) =>
      count === 1 ? '1 flagged card to fix next' : `${count} flagged cards to fix next`,
    reviewSubtitle: 'Open a flagged card to see the repair steps.',
    openFocusLens: 'Open Focus Lens',
    focusLensTitle: 'Focus Lens',
    focusLensBody: 'Reveal the next step from this scan.',
    focusLensAction: 'Reveal next step',
    restart: 'Restart demo',
    flaggedCtaTitle: 'You found the next fix.',
    flaggedCtaBody:
      'The full app goes deeper with separate resume, portfolio, and LinkedIn Assessment Decks.',
    flaggedCtaPrimary: 'Get the full mobile app',
    noGapCtaTitle: 'No obvious gaps in this quick scan.',
    noGapCtaBody:
      'The full app goes deeper with separate resume, portfolio, and LinkedIn Assessment Decks.',
    noGapCtaPrimary: 'Run the full audit',
    sectionLabels: {
      curriculo: 'Resume',
      portfolio: 'Portfolio',
      linkedin: 'LinkedIn',
    },
  },
  'pt-BR': {
    appName: 'MAGI Decks',
    introTitle: 'Veja o que ajustar antes da proxima candidatura',
    introBody:
      'Passe por seis verificacoes rapidas de curriculo, portfolio e LinkedIn, depois saia com um proximo passo claro.',
    introPrimary: 'Comecar demo',
    introDeckPreviewTitle: 'Esta leitura rapida verifica',
    introDeckPreview: {
      curriculo: ['Clareza da vaga', 'Prova recente'],
      portfolio: ['Contexto do projeto', 'Relevancia'],
      linkedin: ['Posicionamento', 'Prova visivel'],
    },
    deckTitle: 'Panorama dos materiais de candidatura',
    cardsLabel: '6 cards',
    languageLabel: 'Idioma',
    sorting: 'Organizando suas respostas...',
    decisionYes: 'Ja fiz',
    decisionNo: 'Preciso melhorar',
    reviewTopTitle: 'Review Summary',
    reviewMainTitle: (count) =>
      count === 1 ? '1 card sinalizado para ajustar agora' : `${count} cards sinalizados para ajustar agora`,
    reviewSubtitle: 'Abra um card sinalizado para ver os passos de ajuste.',
    openFocusLens: 'Abrir Focus Lens',
    focusLensTitle: 'Focus Lens',
    focusLensBody: 'Revele o proximo passo desta leitura.',
    focusLensAction: 'Revelar proximo passo',
    restart: 'Reiniciar demo',
    flaggedCtaTitle: 'Voce encontrou o proximo ajuste.',
    flaggedCtaBody:
      'O app completo vai mais fundo com decks separados de curriculo, portfolio e LinkedIn.',
    flaggedCtaPrimary: 'Baixar o app completo',
    noGapCtaTitle: 'Nenhuma lacuna obvia nesta demo.',
    noGapCtaBody:
      'O app completo vai mais fundo com decks separados de curriculo, portfolio e LinkedIn.',
    noGapCtaPrimary: 'Fazer a auditoria completa',
    sectionLabels: {
      curriculo: 'Curriculo',
      portfolio: 'Portfolio',
      linkedin: 'LinkedIn',
    },
  },
};
