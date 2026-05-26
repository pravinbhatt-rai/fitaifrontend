import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from './api';
import { API } from '@/constants/api';
import { QueryKeys } from '@/constants/config';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface HealthLogPayload {
  sleep_hours: number;
  sleep_quality: number;
  mood: number;
  energy: number;
  hydration_ml: number;
  resting_hr?: number;
  stress_level: number;
  notes?: string;
}

export interface StreakInfo {
  current_streak: number;
  longest_streak: number;
  last_activity_date: string | null;
}

export interface HealthSummary {
  today_log: {
    sleep_hours: number;
    sleep_quality: number;
    mood: number;
    energy: number;
    stress_level: number;
  } | null;
  today_score: {
    total: number;
    grade: string;
    insight: string;
  } | null;
  active_streaks: Record<string, StreakInfo>;
  water_today: {
    total_ml: number;
    goal_ml: number;
    pct: number;
  };
  activity_today: {
    workout: {
      sessions: number;
      calories_burned: number;
    };
    jog: {
      sessions: number;
      calories_burned: number;
      distance_km: number;
    };
    total_calories_burned: number;
  } | null;
  user: {
    name: string;
    level: number;
    xp: number;
  };
}

export interface HealthScoreBreakdown {
  nutrition_score: number;
  workout_score: number;
  sleep_score: number;
  hydration_score: number;
  mood_energy_score: number;
  streak_bonus: number;
  total: number;
  grade: string;
  insight: string;
}

// ── Hooks ─────────────────────────────────────────────────────────────────────

export function useHealthSummary() {
  return useQuery({
    queryKey: QueryKeys.health.summary,
    queryFn: async () => {
      const res = await api.get<HealthSummary>(API.health.summary);
      return res.data;
    },
    staleTime: 1000 * 60 * 2,
  });
}

export function useHealthScore() {
  return useQuery({
    queryKey: QueryKeys.health.score,
    queryFn: async () => {
      const res = await api.get<{ score: HealthScoreBreakdown; date: string }>(
        API.health.scoreToday,
      );
      return res.data;
    },
    staleTime: 1000 * 60 * 5,
  });
}

export function useDailyRoutine() {
  return useQuery({
    queryKey: QueryKeys.health.routine,
    queryFn: async () => {
      const res = await api.get(API.health.routine);
      return res.data;
    },
    staleTime: 1000 * 60 * 60,
  });
}

export function useHealthTrend(days: number = 30) {
  return useQuery({
    queryKey: QueryKeys.health.trend(days),
    queryFn: async () => {
      const res = await api.get(API.health.scoreTrend, { params: { days } });
      return res.data;
    },
    staleTime: 1000 * 60 * 10,
  });
}

export function useLogHealth() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: HealthLogPayload) => {
      const res = await api.post(API.health.log, payload);
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QueryKeys.health.summary });
      qc.invalidateQueries({ queryKey: QueryKeys.health.score });
    },
  });
}
