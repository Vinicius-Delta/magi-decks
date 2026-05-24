// Semantic token names describe the ritual role each color plays, not a literal hue.
export const COLORS = {
  primary: '#2A231E',
  accentBar: '#2A231E',
  ink: '#2A231E',
  ember: '#93AD8F',
  emberSoft: '#DDE8D8',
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
  ashCool: '#A99D93',
  singed: '#DCD1C7',
  paperBurn: '#F4EEE7',
  paperSinged: '#EDE5DA',
  ritualPause: '#FAF5EF',
  inverseText: '#F7F1E7',
  darkSurface: '#302722',
  mutedSurface: '#F3EEE6',
  heavyRule: '#332A24',
  successSurface: '#DDE8D8',
  successFill: '#93AD8F',
  warningSurface: '#F1E5D6',
  warningFill: '#B6926E',
  canvas: '#FAF3EA',
  surface: '#FFFDF8',
  text: '#2A231E',
  textMuted: '#7C6F63',
  textSecondary: '#695D52',
  textTertiary: '#695D52',
  bodySlate: '#544A42',
  infoSurface: '#F6F0EA',
  hairline: '#E4DAD0',
  borderSoft: '#E4DAD0',
  shadow: '#2A231E',
  passoCircle: '#2A231E',
  passoCircleText: '#F7F1E7',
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
    color: COLORS.text,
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
