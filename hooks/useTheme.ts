import { useColorScheme } from 'nativewind';
import { useThemeStore } from '@/store/theme.store';
import { Theme, type ThemeMode } from '@/constants/theme';
import { Colors } from '@/constants/colors';
import { useEffect } from 'react';

export function useTheme() {
  const { colorScheme: stored, setColorScheme } = useThemeStore();
  const { colorScheme: system, setColorScheme: setNativeWindScheme } = useColorScheme();

  const resolved: ThemeMode =
    stored === 'system' ? (system === 'dark' ? 'dark' : 'light') : stored;

  const isDark = resolved === 'dark';

  useEffect(() => {
    setNativeWindScheme(resolved);
  }, [resolved, setNativeWindScheme]);

  const theme = Theme[resolved];
  const colors = isDark ? Colors.dark : Colors.light;

  return {
    colorScheme: stored,
    resolvedScheme: resolved,
    isDark,
    theme,
    colors,
    setColorScheme,
    toggleScheme: () => setColorScheme(isDark ? 'light' : 'dark'),
  };
}
