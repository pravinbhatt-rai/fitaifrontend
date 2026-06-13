import Constants from 'expo-constants';
import { NativeModules, Platform } from 'react-native';

const extra = Constants.expoConfig?.extra ?? {};

function resolveApiUrl(): string {
  // 1. Explicit env override — set EXPO_PUBLIC_API_URL for production builds
  const envUrl = process.env.EXPO_PUBLIC_API_URL;
  if (envUrl) return envUrl;

  // 2. NativeModules.SourceCode.scriptURL is the most reliable source: it is the
  //    actual URL Metro used to deliver this bundle, so its hostname is always the
  //    correct LAN IP — works on physical Android, physical iOS, any network.
  try {
    const scriptURL: string | undefined = NativeModules.SourceCode?.scriptURL;
    if (scriptURL) {
      // e.g. "http://192.168.1.18:8081/index.bundle?platform=android&..."
      const match = scriptURL.match(/^https?:\/\/([^:/]+)/);
      const host = match?.[1];
      if (host && host !== 'localhost' && host !== '127.0.0.1') {
        return `http://${host}:8000`;
      }
    }
  } catch {
    // not available in web or bare workflow — continue
  }

  // 3. Expo Go manifest fallback (covers SDK < 49 and some edge cases)
  const debuggerHost =
    (Constants as any).expoGoConfig?.debuggerHost ??
    (Constants as any).manifest?.debuggerHost ??
    (Constants as any).manifest2?.extra?.expoGo?.debuggerHost;
  if (debuggerHost) {
    const host = (debuggerHost as string).split(':')[0];
    if (host && host !== 'localhost' && host !== '127.0.0.1') {
      return `http://${host}:8000`;
    }
  }

  // 4. Android emulator (host machine is at 10.0.2.2 inside the AVD)
  if (Platform.OS === 'android') return 'http://10.0.2.2:8000';

  // 5. iOS simulator / web
  return 'http://localhost:8000';
}

export const Config = {
  apiUrl: (extra.apiUrl as string) || resolveApiUrl(),
  apiTimeout: Number(process.env.EXPO_PUBLIC_API_TIMEOUT ?? 30000),
  appEnv: (process.env.EXPO_PUBLIC_APP_ENV ?? 'development') as
    | 'development'
    | 'staging'
    | 'production',
  isDev: process.env.EXPO_PUBLIC_APP_ENV !== 'production',
  isProd: process.env.EXPO_PUBLIC_APP_ENV === 'production',
} as const;

export const QueryKeys = {
  auth: {
    me: ['auth', 'me'] as const,
  },
  workouts: {
    all: ['workouts'] as const,
    list: (filters?: Record<string, unknown>) => ['workouts', 'list', filters] as const,
    detail: (id: string) => ['workouts', id] as const,
    history: ['workouts', 'history'] as const,
    stats: ['workouts', 'stats'] as const,
  },
  nutrition: {
    all: ['nutrition'] as const,
    today: ['nutrition', 'today'] as const,
    log: (date: string) => ['nutrition', 'log', date] as const,
    history: (days: number) => ['nutrition', 'history', days] as const,
    foods: (query: string) => ['nutrition', 'foods', query] as const,
    goals: ['nutrition', 'goals'] as const,
    mealPlan: ['nutrition', 'meal-plan'] as const,
  },
  health: {
    summary: ['health', 'summary'] as const,
    score: ['health', 'score'] as const,
    routine: ['health', 'routine'] as const,
    trend: (days: number) => ['health', 'trend', days] as const,
  },
  achievements: {
    all: ['achievements'] as const,
    recent: ['achievements', 'recent'] as const,
    streaks: ['achievements', 'streaks'] as const,
  },
  leaderboard: {
    global: (limit: number) => ['leaderboard', 'global', limit] as const,
    weekly: (limit: number) => ['leaderboard', 'weekly', limit] as const,
    myRank: ['leaderboard', 'rank'] as const,
  },
  chat: {
    sessions: ['chat', 'sessions'] as const,
    history: (id: number) => ['chat', 'session', id, 'history'] as const,
  },
  profile: {
    stats: ['profile', 'stats'] as const,
    settings: ['profile', 'settings'] as const,
  },
} as const;
