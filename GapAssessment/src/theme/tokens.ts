// Semantic token names describe the ritual role each color plays, not a literal hue.
export const COLORS = {
  primary: '#171311',
  accentBar: '#171311',
  ink: '#171311',
  ember: '#7A4D25',
  emberSoft: '#88592C',
  emberGlow: '#5E3816',
  ash: '#6E685F',
  ashCool: '#736C66',
  singed: '#D9C3A5',
  paperBurn: '#F6EFE5',
  paperSinged: '#E8DDD0',
  ritualPause: '#F5F0E8',
  inverseText: '#F7F2EA',
  darkSurface: '#1B1714',
  mutedSurface: '#F1ECE4',
  heavyRule: '#1A1310',
  successSurface: '#E8EDE3',
  successFill: '#9CAF88',
  warningSurface: '#F5EBD6',
  warningFill: '#D4A574',
  canvas: '#FBF8F3',
  surface: '#FFFFFF',
  text: '#1A1310',
  textMuted: '#8B8680',
  textSecondary: '#6B6660',
  textTertiary: '#8B8680',
  bodySlate: '#5D5650',
  infoSurface: '#F8F5F0',
  hairline: '#D9D1C8',
  borderSoft: '#D9D1C8',
  shadow: '#1A1310',
  passoCircle: '#171311',
  passoCircleText: '#F7F2EA',
  swipeGlowSuccess: 'rgba(232, 237, 227, 0.4)',
  swipeGlowWarning: 'rgba(245, 235, 214, 0.4)',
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
  xs: 12,
  sm: 13,
  base: 14,
  body: 15,
  title: 18,
  headline: 20,
  section: 24,
  display: 32,
  hero: 36,
  heroTitle: 36,
} as const;

export const FONT_FAMILIES = {
  serif: 'Roboto Slab',
  sansSerif: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica Neue', sans-serif",
} as const;

export const FONT_WEIGHT = {
  light: '400',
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
