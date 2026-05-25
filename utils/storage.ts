import { MMKV } from 'react-native-mmkv';

export const storage = new MMKV({
  id: 'fitai-storage',
  encryptionKey: 'fitai-secret-key',
});

export const mmkvStorage = {
  getItem: (key: string): string | null => {
    const value = storage.getString(key);
    return value ?? null;
  },
  setItem: (key: string, value: string): void => {
    storage.set(key, value);
  },
  removeItem: (key: string): void => {
    storage.delete(key);
  },
  clear: (): void => {
    storage.clearAll();
  },
  getAllKeys: (): string[] => {
    return storage.getAllKeys();
  },
};

export const zustandStorage = {
  getItem: (key: string): string | null => {
    return mmkvStorage.getItem(key);
  },
  setItem: (key: string, value: string): void => {
    mmkvStorage.setItem(key, value);
  },
  removeItem: (key: string): void => {
    mmkvStorage.removeItem(key);
  },
};

export function storeJSON<T>(key: string, value: T): void {
  storage.set(key, JSON.stringify(value));
}

export function loadJSON<T>(key: string): T | null {
  const raw = storage.getString(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}
