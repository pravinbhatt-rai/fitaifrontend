import { useCallback } from 'react';
import { useAppStore } from '@/store/app.store';
import type { ToastType } from '@/types/common';

interface ShowToastOptions {
  title: string;
  description?: string;
  duration?: number;
}

export function useToast() {
  const addToast = useAppStore((s) => s.addToast);
  const removeToast = useAppStore((s) => s.removeToast);

  const show = useCallback(
    (type: ToastType, options: ShowToastOptions) => {
      addToast({ type, ...options });
    },
    [addToast],
  );

  return {
    success: (options: ShowToastOptions) => show('success', options),
    error: (options: ShowToastOptions) => show('error', options),
    warning: (options: ShowToastOptions) => show('warning', options),
    info: (options: ShowToastOptions) => show('info', options),
    dismiss: removeToast,
  };
}
