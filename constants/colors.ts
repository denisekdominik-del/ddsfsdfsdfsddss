import type { AccentColor } from '@/types';

export const ACCENT_COLORS: Record<AccentColor, string> = {
  blue: '#007AFF',
  green: '#34C759',
  orange: '#FF9500',
  red: '#FF3B30',
  purple: '#AF52DE',
  yellow: '#FFCC00',
};

export const ACCENT_OPTIONS: AccentColor[] = ['blue', 'green', 'orange', 'red', 'purple', 'yellow'];

export const SESSION_COLOR_PALETTE = [
  '#007AFF',
  '#34C759',
  '#FF9500',
  '#FF3B30',
  '#AF52DE',
  '#FFCC00',
  '#5AC8FA',
  '#FF2D55',
  '#8E8E93',
];

export const lightTheme = {
  bg: '#FFFFFF',
  bgElevated: '#F5F5F7',
  bgSubtle: '#FAFAFA',
  text: '#0A0A0A',
  textDim: '#6E6E73',
  textMuted: '#A1A1A6',
  border: '#E5E5EA',
  borderStrong: '#D1D1D6',
  cardShadow: 'rgba(0, 0, 0, 0.04)',
  success: '#34C759',
  danger: '#FF3B30',
};

export const darkTheme = {
  bg: '#000000',
  bgElevated: '#1C1C1E',
  bgSubtle: '#0F0F0F',
  text: '#FFFFFF',
  textDim: '#AEAEB2',
  textMuted: '#636366',
  border: '#2C2C2E',
  borderStrong: '#3A3A3C',
  cardShadow: 'rgba(0, 0, 0, 0.3)',
  success: '#30D158',
  danger: '#FF453A',
};

export type Theme = typeof lightTheme;
