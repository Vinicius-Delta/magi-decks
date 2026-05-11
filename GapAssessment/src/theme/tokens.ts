// Semantic token names describe the ritual role each color plays, not a literal hue.
export const COLORS = {
  primary: '#1F271C',
  accentBar: '#1F271C',
  ink: '#1F271C',
  ember: '#627C44',
  emberSoft: '#748F56',
  emberGlow: '#465A31',
  ash: '#707864',
  ashCool: '#7E8773',
  singed: '#CAD4BA',
  paperBurn: '#EEF2E7',
  paperSinged: '#E1E8D6',
  ritualPause: '#F2F5EC',
  inverseText: '#F5F4EC',
  darkSurface: '#242D20',
  mutedSurface: '#E8EDE0',
  heavyRule: '#273020',
  successSurface: '#E3ECD8',
  successFill: '#7E9960',
  warningSurface: '#F2E8D2',
  warningFill: '#BF9150',
  canvas: '#F6F8F1',
  surface: '#FCFDF8',
  text: '#1F271C',
  textMuted: '#7B8471',
  textSecondary: '#656E5D',
  textTertiary: '#7B8471',
  bodySlate: '#535C4C',
  infoSurface: '#F0F4E9',
  hairline: '#D4DDC8',
  borderSoft: '#D4DDC8',
  shadow: '#1F271C',
  passoCircle: '#1F271C',
  passoCircleText: '#F5F4EC',
  swipeGlowSuccess: 'rgba(227, 236, 216, 0.44)',
  swipeGlowWarning: 'rgba(242, 232, 210, 0.44)',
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
