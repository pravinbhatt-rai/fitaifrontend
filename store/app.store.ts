import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { ToastMessage } from '@/types/common';

interface AppState {
  isLoading: boolean;
  loadingMessage: string | null;
  toasts: ToastMessage[];
  isOnline: boolean;
}

interface AppActions {
  showLoading: (message?: string) => void;
  hideLoading: () => void;
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  removeToast: (id: string) => void;
  setOnlineStatus: (isOnline: boolean) => void;
}

export const useAppStore = create<AppState & AppActions>()(
  immer((set) => ({
    isLoading: false,
    loadingMessage: null,
    toasts: [],
    isOnline: true,

    showLoading: (message) =>
      set((state) => {
        state.isLoading = true;
        state.loadingMessage = message ?? null;
      }),

    hideLoading: () =>
      set((state) => {
        state.isLoading = false;
        state.loadingMessage = null;
      }),

    addToast: (toast) =>
      set((state) => {
        const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2)}`;
        state.toasts.push({ ...toast, id });
      }),

    removeToast: (id) =>
      set((state) => {
        state.toasts = state.toasts.filter((t) => t.id !== id);
      }),

    setOnlineStatus: (isOnline) =>
      set((state) => {
        state.isOnline = isOnline;
      }),
  })),
);
