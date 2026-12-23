import { Platform } from 'react-native';

export const colors = {
  bg: '#0b0d14',
  card: '#151927',
  cardBorder: '#232a3d',
  raised: '#1a1e2b',
  raisedActive: '#2c3245',
  track: '#232a3d',
  text: '#f2f4ff',
  textDim: '#8a93b2',
  accent: '#7c6bff',
  neonGreen: '#2ef2a0',
  neonPink: '#ff4fd8',
  neonBlue: '#3ab8ff',
  neonRed: '#ff2d6f',
  neonOrange: '#ffb347',
  neonYellow: '#ffd43b',
};

/** Swatches offered by the Playground color pickers. */
export const swatches = [
  colors.neonGreen,
  colors.accent,
  colors.neonPink,
  colors.neonBlue,
  colors.neonRed,
  colors.neonOrange,
  colors.neonYellow,
  '#ffffff',
  colors.track,
  'transparent',
];

export const mono = Platform.select({
  ios: 'Menlo',
  android: 'monospace',
  default: 'monospace',
});

export const radii = { card: 20, control: 12, pill: 999 };
