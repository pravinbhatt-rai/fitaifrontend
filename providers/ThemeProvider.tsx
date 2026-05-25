import React, { useEffect } from 'react';
import { useColorScheme } from 'nativewind';
import { useThemeStore } from '@/store/theme.store';

interface ThemeProviderProps {
  children: React.ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const { colorScheme: stored } = useThemeStore();
  const { colorScheme: system, setColorScheme } = useColorScheme();

  useEffect(() => {
    if (stored === 'system') {
      setColorScheme(system ?? 'light');
    } else {
      setColorScheme(stored);
    }
  }, [stored, system, setColorScheme]);

  return <>{children}</>;
}
