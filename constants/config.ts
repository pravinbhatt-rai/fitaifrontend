import Constants from 'expo-constants';

const extra = Constants.expoConfig?.extra ?? {};

export const Config = {
  apiUrl: (extra.apiUrl as string) ?? 'http://localhost:3000/v1',
  apiTimeout: Number(process.env.EXPO_PUBLIC_API_TIMEOUT ?? 10000),
  appEnv: (process.env.EXPO_PUBLIC_APP_ENV ?? 'development') as
    | 'development'
    | 'staging'
    | 'production',
  isDev: process.env.EXPO_PUBLIC_APP_ENV === 'development',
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
  },
  nutrition: {
    all: ['nutrition'] as const,
    log: (date: string) => ['nutrition', 'log', date] as const,
    foods: (query: string) => ['nutrition', 'foods', query] as const,
    goals: ['nutrition', 'goals'] as const,
  },
  profile: {
    stats: ['profile', 'stats'] as const,
    settings: ['profile', 'settings'] as const,
  },
} as const;
