import type { DemoLocale } from '@/lib/demoTypes';

export type MarketingCopy = {
  headline: string;
  statements: [string, string, string];
  skipLabel: string;
  ctaLabel: string;
  langLabel: string;
};

export const MARKETING_COPY: Record<DemoLocale, MarketingCopy> = {
  en: {
    headline: 'The Audit.',
    statements: [
      'You are guessing why you got rejected. Modifying your portfolio based on silence.',
      'Following subjective advice. Tweaking colors instead of structure.',
      'Stop guessing. Run the diagnostic.',
    ],
    skipLabel: 'Skip to demo',
    ctaLabel: 'Run the diagnostic',
    langLabel: 'Switch language',
  },
  'pt-BR': {
    headline: 'A Auditoria.',
    statements: [
      'Você está adivinhando por que foi rejeitado. Mudando seu portfólio com base no silêncio.',
      'Seguindo conselhos subjetivos. Ajustando cores em vez de estrutura.',
      'Pare de adivinhar. Rode o diagnóstico.',
    ],
    skipLabel: 'Ir para a demo',
    ctaLabel: 'Rode o diagnóstico',
    langLabel: 'Trocar idioma',
  },
};
