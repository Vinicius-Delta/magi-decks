import { COLORS, withAlpha } from './tokens';

export type DeckTheme = {
  surface: string;
  surfaceMuted: string;
  border: string;
  accent: string;
  /** Supporting text on the filled deck face. */
  onSurface: string;
  /** Titles and labels on the filled deck face. */
  title: string;
};

export const DECK_THEMES = {
  curriculo: {
    surface: COLORS.curriculoSurface,
    surfaceMuted: COLORS.curriculoSurfaceMuted,
    border: COLORS.curriculoBorder,
    accent: COLORS.curriculoAccent,
    onSurface: COLORS.curriculoOnSurface,
    title: COLORS.ink,
  },
  portfolio: {
    surface: COLORS.portfolioSurface,
    surfaceMuted: COLORS.portfolioSurfaceMuted,
    border: COLORS.portfolioBorder,
    accent: COLORS.portfolioAccent,
    onSurface: COLORS.portfolioOnSurface,
    title: COLORS.ink,
  },
  linkedin: {
    surface: COLORS.linkedinSurface,
    surfaceMuted: COLORS.linkedinSurfaceMuted,
    border: COLORS.linkedinBorder,
    accent: COLORS.linkedinAccent,
    onSurface: COLORS.linkedinOnSurface,
    title: COLORS.inverseText,
  },
} as const satisfies Record<'curriculo' | 'portfolio' | 'linkedin', DeckTheme>;

export type DeckThemeId = keyof typeof DECK_THEMES;

function resolveDeckTheme(themeOrId: DeckTheme | string | null | undefined): DeckTheme {
  if (themeOrId && typeof themeOrId === 'object') {
    return themeOrId;
  }

  if (themeOrId && Object.prototype.hasOwnProperty.call(DECK_THEMES, themeOrId)) {
    return DECK_THEMES[themeOrId as DeckThemeId];
  }

  return DECK_THEMES.curriculo;
}

export function getDeckTheme(deckId?: string | null): DeckTheme {
  return resolveDeckTheme(deckId);
}

export function getDeckSurfaceTintStyle(
  themeOrId: DeckTheme | string | null | undefined,
  options?: {
    surfaceAlpha?: number;
    borderAlpha?: number;
    baseSurface?: string;
  }
) {
  const theme = resolveDeckTheme(themeOrId);

  return {
    backgroundColor: withAlpha(options?.baseSurface ?? COLORS.surface, options?.surfaceAlpha ?? 0.96),
    borderColor: withAlpha(theme.border, options?.borderAlpha ?? 0.34),
  };
}

export function getDeckMutedTintStyle(
  themeOrId: DeckTheme | string | null | undefined,
  options?: {
    surfaceAlpha?: number;
    borderAlpha?: number;
  }
) {
  const theme = resolveDeckTheme(themeOrId);

  return {
    backgroundColor: withAlpha(theme.surfaceMuted, options?.surfaceAlpha ?? 0.22),
    borderColor: withAlpha(theme.border, options?.borderAlpha ?? 0.34),
  };
}

export function getDeckStepBadgeTintStyle(
  themeOrId: DeckTheme | string | null | undefined,
  options?: {
    surfaceAlpha?: number;
    borderAlpha?: number;
  }
) {
  const theme = resolveDeckTheme(themeOrId);

  return {
    backgroundColor: withAlpha(theme.surfaceMuted, options?.surfaceAlpha ?? 0.3),
    borderColor: withAlpha(theme.border, options?.borderAlpha ?? 0.38),
  };
}

export function getDeckAccentFillStyle(
  themeOrId: DeckTheme | string | null | undefined,
  alpha = 0.62
) {
  const theme = resolveDeckTheme(themeOrId);

  return {
    backgroundColor: withAlpha(theme.accent, alpha),
  };
}

export function getDeckAccentTextStyle(
  themeOrId: DeckTheme | string | null | undefined,
  alpha = 0.72
) {
  const theme = resolveDeckTheme(themeOrId);

  return {
    color: withAlpha(theme.accent, alpha),
  };
}
