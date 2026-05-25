import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { zustandStorage } from '@/utils/storage';
import type { ColorScheme } from '@/types/common';

interface ThemeState {
  colorScheme: ColorScheme;
}

interface ThemeActions {
  setColorScheme: (scheme: ColorScheme) => void;
  toggleColorScheme: () => void;
}

export const useThemeStore = create<ThemeState & ThemeActions>()(
  persist(
    (set, get) => ({
      colorScheme: 'system',

      setColorScheme: (scheme) => set({ colorScheme: scheme }),

      toggleColorScheme: () => {
        const current = get().colorScheme;
        set({ colorScheme: current === 'light' ? 'dark' : 'light' });
      },
    }),
    {
      name: 'theme-store',
      storage: createJSONStorage(() => zustandStorage),
    },
  ),
);
