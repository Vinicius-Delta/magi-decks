// Semantic token names describe the ritual role each color plays, not a literal hue.
export const COLORS = {
  primary: '#2A231E',
  accentBar: '#2A231E',
  ink: '#2A231E',
  ember: '#7FA89B',
  emberSoft: '#C5DFCB',
  emberGlow: 'rgba(92, 127, 120, 1)',
  ash: '#8A7E72',
  ashCool: '#978B80',
  singed: '#D8CCBC',
  paperBurn: '#F4ECE0',
  paperSinged: '#EEE2D4',
  ritualPause: '#FAF4EB',
  inverseText: '#F7F1E7',
  darkSurface: '#302722',
  mutedSurface: '#F1E6D8',
  heavyRule: '#332A24',
  successSurface: '#C5DFCB',
  successFill: '#7FA89B',
  warningSurface: '#F1E5D6',
  warningFill: '#B6926E',
  canvas: '#F7F0E6',
  surface: '#FFF9F2',
  text: '#2A231E',
  textMuted: '#7C6F63',
  textSecondary: '#695D52',
  textTertiary: '#695D52',
  bodySlate: '#544A42',
  infoSurface: '#F6EEE3',
  hairline: '#DDD0C0',
  borderSoft: '#DDD0C0',
  shadow: '#2A231E',
  passoCircle: '#2A231E',
  passoCircleText: '#F7F1E7',
  swipeGlowSuccess: 'rgba(197, 223, 203, 0.44)',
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
