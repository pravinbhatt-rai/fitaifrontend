import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { zustandStorage } from '@/utils/storage';
import type { User } from '@/types/user';

interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isOnboarded: boolean;
  isHydrated: boolean;
}

interface AuthActions {
  setAuth: (user: User, token: string, refreshToken?: string) => void;
  setUser: (user: User) => void;
  setToken: (token: string) => void;
  setOnboarded: (value: boolean) => void;
  logout: () => void;
  setHydrated: () => void;
}

const initialState: AuthState = {
  user: null,
  token: null,
  refreshToken: null,
  isAuthenticated: false,
  isOnboarded: false,
  isHydrated: false,
};

export const useAuthStore = create<AuthState & AuthActions>()(
  persist(
    immer((set) => ({
      ...initialState,

      setAuth: (user, token, refreshToken) =>
        set((state) => {
          state.user = user;
          state.token = token;
          state.refreshToken = refreshToken ?? null;
          state.isAuthenticated = true;
        }),

      setOnboarded: (value) =>
        set((state) => {
          state.isOnboarded = value;
        }),

      setUser: (user) =>
        set((state) => {
          state.user = user;
        }),

      setToken: (token) =>
        set((state) => {
          state.token = token;
        }),

      logout: () =>
        set((state) => {
          state.user = null;
          state.token = null;
          state.refreshToken = null;
          state.isAuthenticated = false;
        }),

      setHydrated: () =>
        set((state) => {
          state.isHydrated = true;
        }),
    })),
    {
      name: 'auth-store',
      storage: createJSONStorage(() => zustandStorage),
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
        isOnboarded: state.isOnboarded,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated();
      },
    },
  ),
);
