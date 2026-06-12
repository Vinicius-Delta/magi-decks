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
  preRevealKicker: string;
  preRevealTapHint: string;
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
    appName: 'MAGI Decks Demo',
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
    deckTitle: 'MAGI Decks Demo',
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
    preRevealKicker: 'NEXT STEP',
    preRevealTapHint: 'Tap to reveal',
    restart: 'Restart demo',
    flaggedCtaTitle: 'You found what needs work.',
    flaggedCtaBody:
      'This quick scan surfaced gaps worth improving. The full app checks your resume, portfolio, and LinkedIn in deeper, separate Assessment Decks.',
    flaggedCtaPrimary: 'Get the full mobile app',
    noGapCtaTitle: 'No obvious gaps in the quick scan.',
    noGapCtaBody:
      'That means the six demo checks passed. The full app goes deeper across separate resume, portfolio, and LinkedIn Assessment Decks before your next application.',
    noGapCtaPrimary: 'Run the full audit',
    sectionLabels: {
      curriculo: 'Resume',
      portfolio: 'Portfolio',
      linkedin: 'LinkedIn',
    },
  },
  'pt-BR': {
    appName: 'MAGI Decks Demo',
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
    preRevealKicker: 'PRÓXIMO PASSO',
    preRevealTapHint: 'Toque para revelar',
    restart: 'Reiniciar demo',
    flaggedCtaTitle: 'Voce encontrou o que precisa de ajuste.',
    flaggedCtaBody:
      'Esta leitura rapida mostrou lacunas que valem melhorar. O app completo analisa curriculo, portfolio e LinkedIn em Assessment Decks separados e mais profundos.',
    flaggedCtaPrimary: 'Baixar o app completo',
    noGapCtaTitle: 'Nenhuma lacuna obvia nesta leitura rapida.',
    noGapCtaBody:
      'Isso significa que as seis verificacoes da demo passaram. O app completo vai mais fundo em decks separados de curriculo, portfolio e LinkedIn antes da sua proxima candidatura.',
    noGapCtaPrimary: 'Fazer a auditoria completa',
    sectionLabels: {
      curriculo: 'Curriculo',
      portfolio: 'Portfolio',
      linkedin: 'LinkedIn',
    },
  },
};
