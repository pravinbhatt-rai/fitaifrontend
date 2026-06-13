import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from './api';
import { API } from '@/constants/api';
import { QueryKeys } from '@/constants/config';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface ExerciseInPlan {
  name: string;
  sets: number;
  reps: string;
  rest_seconds: number;
  muscle_group: string;
  equipment: string;
  instructions: string;
  estimated_calories: number;
}

export interface WorkoutPlan {
  workout_name: string;
  description: string;
  target_muscles: string[];
  difficulty: string;
  estimated_duration_mins: number;
  estimated_calories: number;
  exercises: ExerciseInPlan[];
  warmup: string[];
  cooldown: string[];
}

export interface DailyPlan {
  should_workout: boolean;
  reason: string;
  workout_plan: WorkoutPlan | null;
  rest_activities: string[];
}

export interface LogExercisePayload {
  exercise_name: string;
  muscle_group: string;
  sets: Array<{ weight_kg: number; reps: number }>;
  duration_mins?: number;
}

export interface ExerciseLog {
  id: number;
  session_id: number;
  exercise_name: string;
  muscle_group: string;
  sets_json: Array<{ weight_kg: number; reps: number }>;
  calories_burned: number;
  completed_at: string;
}

export interface WorkoutHistoryEntry {
  id: number;
  started_at: string;
  completed_at: string | null;
  total_calories: number | null;
  total_duration_mins: number | null;
  exercise_count: number;
}

// ── API calls ─────────────────────────────────────────────────────────────────

export function useWorkoutToday() {
  return useQuery({
    queryKey: QueryKeys.workouts.list({ today: true }),
    queryFn: async () => {
      const res = await api.get<DailyPlan>(API.workout.today, { timeout: 90000 });
      return res.data;
    },
    staleTime: 1000 * 60 * 30,
  });
}

export function useWorkoutHistory(days: number = 30) {
  return useQuery({
    queryKey: [...QueryKeys.workouts.history, days],
    queryFn: async () => {
      const res = await api.get<WorkoutHistoryEntry[]>(API.workout.history, {
        params: { days },
      });
      return res.data;
    },
    staleTime: 1000 * 60 * 10,
  });
}

export function useWeeklyAnalysis() {
  return useQuery({
    queryKey: QueryKeys.workouts.stats,
    queryFn: async () => {
      const res = await api.get('/api/workout/analysis/week');
      return res.data;
    },
    staleTime: 1000 * 60 * 10,
  });
}

export function useStartSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await api.post<{ session_id: number; started_at: string }>(
        API.workout.startSession,
      );
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QueryKeys.workouts.all });
    },
  });
}

export function useLogExercise(sessionId: number | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: LogExercisePayload) => {
      if (!sessionId) throw new Error('No active session');
      const res = await api.post<ExerciseLog>(
        API.workout.logExercise(sessionId),
        payload,
      );
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QueryKeys.workouts.all });
    },
  });
}

export function useCompleteSession(sessionId: number | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!sessionId) throw new Error('No active session');
      const res = await api.post(API.workout.completeSession(sessionId));
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QueryKeys.workouts.all });
      qc.invalidateQueries({ queryKey: QueryKeys.achievements.all });
      qc.invalidateQueries({ queryKey: QueryKeys.health.summary });
    },
  });
}

export function useGenerateWorkout() {
  return useMutation({
    mutationFn: async (payload: {
      target_muscles?: string[];
      duration_mins?: number;
      equipment?: string[];
    }) => {
      const res = await api.post<WorkoutPlan>('/api/workout/generate', payload);
      return res.data;
    },
  });
}
