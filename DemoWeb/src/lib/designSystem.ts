import type { CSSProperties } from 'react';
import type { DemoThemeId } from './demoTypes';

export const COLORS = {
  ink: '#2A231E',
  ember: '#93AD8F',
  emberGlow: 'rgba(88, 112, 82, 1)',
  curriculoSurface: '#F8E8DB',
  curriculoSurfaceMuted: '#F1D8C2',
  curriculoBorder: '#D8B594',
  curriculoAccent: '#986245',
  portfolioSurface: '#E5EBDD',
  portfolioSurfaceMuted: '#D7E1CF',
  portfolioBorder: '#B7C2AE',
  portfolioAccent: '#6E806A',
  linkedinSurface: '#E2E9F1',
  linkedinSurfaceMuted: '#D2DCE7',
  linkedinBorder: '#B0BEC9',
  linkedinAccent: '#627487',
  ash: '#9A8D82',
  singed: '#DCD1C7',
  paperBurn: '#F4EEE7',
  paperSinged: '#EDE5DA',
  ritualPause: '#FAF4EB',
  inverseText: '#F7F1E7',
  successSurface: '#DDE8D8',
  warningSurface: '#F1E5D6',
  warningFill: '#B6926E',
  canvas: '#FAF3EA',
  surface: '#FFFDF8',
  textMuted: '#7C6F63',
  textSecondary: '#695D52',
  bodySlate: '#544A42',
  hairline: '#E4DAD0',
} as const;

export const APP_FRAME_MAX_WIDTH = 480;

export const DECK_THEMES = {
  curriculo: {
    surface: COLORS.curriculoSurface,
    surfaceMuted: COLORS.curriculoSurfaceMuted,
    border: COLORS.curriculoBorder,
    accent: COLORS.curriculoAccent,
  },
  portfolio: {
    surface: COLORS.portfolioSurface,
    surfaceMuted: COLORS.portfolioSurfaceMuted,
    border: COLORS.portfolioBorder,
    accent: COLORS.portfolioAccent,
  },
  linkedin: {
    surface: COLORS.linkedinSurface,
    surfaceMuted: COLORS.linkedinSurfaceMuted,
    border: COLORS.linkedinBorder,
    accent: COLORS.linkedinAccent,
  },
} as const satisfies Record<DemoThemeId, {
  surface: string;
  surfaceMuted: string;
  border: string;
  accent: string;
}>;

export function getDeckCssVars(themeId: DemoThemeId): CSSProperties {
  const theme = DECK_THEMES[themeId];

  return {
    '--deck-surface': theme.surface,
    '--deck-surface-muted': theme.surfaceMuted,
    '--deck-border': theme.border,
    '--deck-accent': theme.accent,
  } as CSSProperties;
}

export function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(' ');
}
