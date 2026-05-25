export type ColorScheme = 'light' | 'dark' | 'system';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
  duration?: number;
}

export type LoadingState = 'idle' | 'loading' | 'success' | 'error';

export interface SelectOption<T = string> {
  label: string;
  value: T;
}

export type WithChildren<T = object> = T & {
  children: React.ReactNode;
};

export type Nullable<T> = T | null;

export type Optional<T> = T | undefined;

export interface Timestamps {
  createdAt: string;
  updatedAt: string;
}

export type ID = string;
