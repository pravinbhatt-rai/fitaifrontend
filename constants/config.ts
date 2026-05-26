import Constants from 'expo-constants';

const extra = Constants.expoConfig?.extra ?? {};

export const Config = {
  apiUrl: (extra.apiUrl as string) ?? 'http://localhost:8000',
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
