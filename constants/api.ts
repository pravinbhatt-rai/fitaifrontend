// Use Config.apiUrl instead — this constant is kept for backwards compatibility only.
export const API_BASE_URL = 'http://localhost:8000';

export const API = {
  // Auth
  auth: {
    register: '/api/user/register',
    login: '/api/user/login',
    me: '/api/user/me',
    updateProfile: '/api/user/me',
  },

  // Nutrition
  nutrition: {
    logText: '/api/nutrition/log/text',
    logImage: '/api/nutrition/log/image',
    deleteLog: (id: number) => `/api/nutrition/log/${id}`,
    today: '/api/nutrition/today',
    history: '/api/nutrition/history',
    mealPlan: '/api/nutrition/meal-plan',
    goals: '/api/nutrition/goals',
  },

  // Workout
  workout: {
    today: '/api/workout/today',
    generatePlan: '/api/workout/plan',
    startSession: '/api/workout/session/start',
    completeSession: (id: number) => `/api/workout/session/${id}/complete`,
    logExercise: (id: number) => `/api/workout/session/${id}/exercise`,
    session: (id: number) => `/api/workout/session/${id}`,
    history: '/api/workout/history',
    exercises: '/api/workout/exercises',
    stats: '/api/workout/stats',
  },

  // Health
  health: {
    log: '/api/health/log',
    logToday: '/api/health/log/today',
    logHistory: '/api/health/log/history',
    scoreToday: '/api/health/score/today',
    scoreTrend: '/api/health/score/trend',
    routine: '/api/health/routine/today',
    water: '/api/health/water',
    waterToday: '/api/health/water/today',
    insights: '/api/health/insights',
    summary: '/api/health/summary',
  },

  // Chat
  chat: {
    createSession: '/api/chat/session',
    sessions: '/api/chat/sessions',
    history: (id: number) => `/api/chat/session/${id}/history`,
    sendMessage: (id: number) => `/api/chat/session/${id}/message`,
    sendImage: (id: number) => `/api/chat/session/${id}/message/image`,
    deleteSession: (id: number) => `/api/chat/session/${id}`,
  },

  // Food detection pipeline (analyze → confirm qty → calculate → log)
  food: {
    analyze: '/api/food/analyze',
    calculate: '/api/food/calculate',
    log: '/api/food/log',
    search: '/api/food/search',
    manualAdd: '/api/food/manual-add',
  },

  // Game
  game: {
    startSession: '/api/game/session/start',
    addPoints: (id: number) => `/api/game/session/${id}/points`,
    endSession: (id: number) => `/api/game/session/${id}/end`,
    session: (id: number) => `/api/game/session/${id}`,
    territory: (id: number) => `/api/game/territory/${id}`,
    map: '/api/game/map',
    locationCheck: '/api/game/location/check',
    stats: '/api/game/stats',
    leaderboard: '/api/game/leaderboard',
  },

  // Achievements
  achievements: {
    me: '/api/achievements/me',
    recent: '/api/achievements/recent',
    streaks: '/api/achievements/streaks',
  },

  // Leaderboard
  leaderboard: {
    global: '/api/leaderboard/global',
    weekly: '/api/leaderboard/weekly',
    myRank: '/api/leaderboard/me/rank',
  },
} as const;
