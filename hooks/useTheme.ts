import { useColorScheme } from 'react-native';
import { lightTheme, darkTheme, ACCENT_COLORS, type Theme } from '@/constants/colors';
import { useTrainingStore } from './useTrainingStore';

export function useTheme(): Theme & { accent: string; isDark: boolean } {
  const scheme = useColorScheme();
  const { state } = useTrainingStore();
  const isDark = scheme === 'dark';
  const base = isDark ? darkTheme : lightTheme;
  const accent = state.profile ? ACCENT_COLORS[state.profile.accent] : ACCENT_COLORS.blue;
  return { ...base, accent, isDark };
}
