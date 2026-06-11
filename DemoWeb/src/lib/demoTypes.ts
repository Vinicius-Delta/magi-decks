export type DemoLocale = 'en' | 'pt-BR';
export type DemoThemeId = 'curriculo' | 'portfolio' | 'linkedin';
export type DemoResponse = 'ja-fiz' | 'preciso-melhorar';
export type DemoPhase =
  | 'intro'
  | 'cards'
  | 'sorting'
  | 'review'
  | 'focus-prereveal'
  | 'focus-revealed';

export type DemoCard = {
  id: string;
  themeId: DemoThemeId;
  affirmacao: string;
  dica: string;
  tituloAcao: string;
  passos: string[];
};

