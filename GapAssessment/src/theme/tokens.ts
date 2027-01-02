// Semantic token names describe the ritual role each color plays, not a literal hue.
export const COLORS = {
  ink: '#171411',
  curriculoSurface: '#EEBC4C',
  curriculoSurfaceMuted: '#D9A232',
  curriculoBorder: '#A87F22',
  curriculoAccent: '#7A5A06',
  curriculoOnSurface: '#3D2E05',
  portfolioSurface: '#F4A6C8',
  portfolioSurfaceMuted: '#E385B0',
  portfolioBorder: '#C57B9C',
  portfolioAccent: '#8E4969',
  portfolioOnSurface: '#3A1A29',
  linkedinSurface: '#096B97',
  linkedinSurfaceMuted: '#07587B',
  linkedinBorder: '#3B93BC',
  linkedinAccent: '#096B97',
  linkedinOnSurface: '#FBF8F1',
  ash: '#9A8D82',
  ashCool: '#A99D93',
  singed: '#D9CCB0',
  paperBurn: '#EFE4CD',
  paperSinged: '#E4D8BE',
  ritualPause: '#FBF8F1',
  inverseText: '#FBF8F1',
  darkSurface: '#302722',
  heavyRule: '#332A24',
  warningSurface: '#F8E1D3',
  warningShade: '#EBC9B3',
  warningFill: '#8A3F1C',
  canvas: '#FBF8F1',
  canvasShade: '#E4D8BE',
  surface: '#FFFDF8',
  surfaceShade: '#EFE4CD',
  paperCard: '#EFE4CD',
  paperCardShade: '#CFC0A0',
  buttonFill: '#D9CCB0',
  buttonFillShade: '#BFAF8A',
  neutralFill: '#E4D8BE',
  neutralEdge: '#CFC0A0',
  neutralLine: '#8F8168',
  highlightOnBlue: '#3B93BC',
  textMuted: '#50473A',
  textSecondary: '#50473A',
  bodySlate: '#50473A',
  hairline: '#D9CCB0',
  swipeGlowSuccess: 'rgba(221, 232, 216, 0.44)',
  swipeGlowWarning: 'rgba(241, 229, 214, 0.44)',
} as const;

export const SPACING = {
  xs: 4,
  xxs: 6,
  sm: 8,
  compact: 10,
  md: 12,
  dense: 14,
  lg: 16,
  inset: 18,
  xl: 20,
  xxl: 24,
  block: 28,
  xxxl: 32,
  screen: 24,
  section: 40,
} as const;

export const RADII = {
  sm: 4,
  md: 8,
  lg: 10,
  xl: 12,
  prompt: 16,
  soft: 18,
  softCard: 24,
  pill: 999,
} as const;

export const TYPE_SCALE = {
  xs: 11,
  sm: 12,
  base: 13,
  label: 13,
  body: 14,
  title: 28,
  headline: 30,
  section: 22,
  display: 48,
  hero: 32,
  heroTitle: 32,
} as const;

export const FONT_FAMILIES = {
  regular: 'WorkSans_400Regular',
  medium: 'WorkSans_500Medium',
  semibold: 'WorkSans_600SemiBold',
  bold: 'WorkSans_700Bold',
  sansSerif: 'WorkSans_400Regular',
  serif: 'WorkSans_700Bold',
} as const;

export const FONT_WEIGHT = {
  light: '400',
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
} as const;

export const PROGRESS_BAR = {
  height: 3,
  borderRadius: 1.5,
} as const;

export const ACCENT_BAR = {
  width: 2,
  borderRadius: 1,
} as const;

export const PASSO_CIRCLE = {
  size: 20,
  fontSize: 11,
  gap: 8,
} as const;

export const ZERO_INSETS = {
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
} as const;

export const TITLE_ROLES = {
  screenHeaderTitle: {
    fontSize: TYPE_SCALE.heroTitle,
    lineHeight: 38,
    letterSpacing: -0.6,
    fontWeight: FONT_WEIGHT.semibold,
    fontFamily: FONT_FAMILIES.semibold,
    color: COLORS.ink,
  },
  promptTitle: {
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.5,
    fontWeight: FONT_WEIGHT.semibold,
    fontFamily: FONT_FAMILIES.semibold,
    color: COLORS.ink,
  },
  promptTitleCompact: {
    fontSize: 20,
    lineHeight: 26,
  },
} as const;

export function withAlpha(hex: string, alpha: number) {
  const normalized = hex.replace('#', '');
  const value = normalized.length === 3
    ? normalized.split('').map((char) => `${char}${char}`).join('')
    : normalized;
  const red = Number.parseInt(value.slice(0, 2), 16);
  const green = Number.parseInt(value.slice(2, 4), 16);
  const blue = Number.parseInt(value.slice(4, 6), 16);

  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}
