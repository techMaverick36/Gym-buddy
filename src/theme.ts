import { TextStyle } from 'react-native';

/**
 * Spotter's Premium Sport-Glass Theme
 * Canvas: Obsidian Navy for smooth, non-fatiguing dark mode depth.
 * Accents: Sport Cyan for high contrast, clean athletic energy.
 */
export const colors = {
  // Deep obsidian navy reduces eye strain while maintaining perfect glass contrast.
  bg: '#0B111E',
  
  // Translucent white overlay catches backing highlights when blurred.
  glass: 'rgba(255, 255, 255, 0.06)',
  surface: '#172030',
  surfaceElevated: '#243044',
  
  // Bright, thin rim simulates polished glass edges.
  hairline: 'rgba(255, 255, 255, 0.14)',

  text: '#FFFFFF',
  // Tinted labels match the cool background matrix.
  textSecondary: 'rgba(228, 235, 245, 0.60)',
  textTertiary: 'rgba(228, 235, 245, 0.35)',

  // Clean, professional athletic palette
  primary: '#00E5FF', 
  primarySoft: 'rgba(0, 229, 255, 0.14)',
  green: '#30D158',
  greenSoft: 'rgba(48, 209, 88, 0.15)',
  amber: '#FFD60A',
  amberSoft: 'rgba(255, 214, 10, 0.14)',
  red: '#FF453A',
  redSoft: 'rgba(255, 69, 58, 0.14)',
  blue: '#0A84FF',
} as const;

export const radius = {
  card: 24,
  control: 14,
  pill: 100,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
} as const;

/** iOS type scale with fixed tracking for high readability. */
export const type: Record<string, TextStyle> = {
  largeTitle: { fontSize: 34, fontWeight: '800', color: colors.text, letterSpacing: 0.37 },
  title1: { fontSize: 28, fontWeight: '700', color: colors.text, letterSpacing: 0.36 },
  title2: { fontSize: 22, fontWeight: '700', color: colors.text, letterSpacing: 0.35 },
  title3: { fontSize: 20, fontWeight: '600', color: colors.text, letterSpacing: 0.38 },
  headline: { fontSize: 17, fontWeight: '600', color: colors.text, letterSpacing: -0.41 },
  body: { fontSize: 17, fontWeight: '400', color: colors.text, letterSpacing: -0.41 },
  subhead: { fontSize: 15, fontWeight: '400', color: colors.textSecondary, letterSpacing: -0.24 },
  footnote: { fontSize: 13, fontWeight: '400', color: colors.textSecondary, letterSpacing: -0.08 },
  caption: { fontSize: 12, fontWeight: '500', color: colors.textSecondary, letterSpacing: 0 },
};

export const TAB_BAR_CLEARANCE = 168;