export const COLORS = {
  primary: '#0057D9',
  successSurface: '#D4EDDA',
  warningSurface: '#FFF3CD',
  canvas: '#F5F5F5',
  surface: '#FFFFFF',
  text: '#1A1A1A',
  textMuted: '#666666',
  textSecondary: '#555555',
  textTertiary: '#666666',
  bodySlate: '#495057',
  infoSurface: '#F8F9FA',
  hairline: '#F0F0F0',
  borderSoft: '#D5DDE5',
  shadow: '#000000',
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  screen: 24,
  section: 40,
} as const;

export const RADII = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;

export const TYPE_SCALE = {
  xs: 12,
  sm: 13,
  base: 14,
  body: 15,
  title: 18,
  headline: 20,
  section: 22,
  display: 28,
  hero: 32,
} as const;

export const FONT_WEIGHT = {
  medium: '500',
  semibold: '600',
  bold: '700',
} as const;

export const ZERO_INSETS = {
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
} as const;
