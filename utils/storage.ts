import AsyncStorage from '@react-native-async-storage/async-storage';

export const zustandStorage = AsyncStorage;

export const mmkvStorage = {
  getItem: (key: string): Promise<string | null> => AsyncStorage.getItem(key),
  setItem: (key: string, value: string): Promise<void> => AsyncStorage.setItem(key, value),
  removeItem: (key: string): Promise<void> => AsyncStorage.removeItem(key),
  clear: (): Promise<void> => AsyncStorage.clear(),
  getAllKeys: (): Promise<readonly string[]> => AsyncStorage.getAllKeys(),
};

export async function storeJSON<T>(key: string, value: T): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export async function loadJSON<T>(key: string): Promise<T | null> {
  const raw = await AsyncStorage.getItem(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}
