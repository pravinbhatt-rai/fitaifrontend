import { api } from './api';
import type { ApiResponse, PaginatedResponse } from '@/types/api';
import type { Workout, WorkoutSession, Exercise } from '@/features/workout/types';

export const workoutService = {
  getWorkouts: async (page = 1, perPage = 20): Promise<PaginatedResponse<Workout>> => {
    const response = await api.get<PaginatedResponse<Workout>>('/workouts', {
      params: { page, perPage },
    });
    return response.data;
  },

  getWorkoutById: async (id: string): Promise<Workout> => {
    const response = await api.get<ApiResponse<Workout>>(`/workouts/${id}`);
    return response.data.data;
  },

  createWorkout: async (data: Omit<Workout, 'id' | 'createdAt' | 'updatedAt'>): Promise<Workout> => {
    const response = await api.post<ApiResponse<Workout>>('/workouts', data);
    return response.data.data;
  },

  logSession: async (workoutId: string, session: Omit<WorkoutSession, 'id'>): Promise<WorkoutSession> => {
    const response = await api.post<ApiResponse<WorkoutSession>>(
      `/workouts/${workoutId}/sessions`,
      session,
    );
    return response.data.data;
  },

  getHistory: async (limit = 10): Promise<WorkoutSession[]> => {
    const response = await api.get<ApiResponse<WorkoutSession[]>>('/workouts/history', {
      params: { limit },
    });
    return response.data.data;
  },

  searchExercises: async (query: string): Promise<Exercise[]> => {
    const response = await api.get<ApiResponse<Exercise[]>>('/exercises/search', {
      params: { q: query },
    });
    return response.data.data;
  },

  getAIWorkoutPlan: async (preferences: Record<string, unknown>): Promise<Workout[]> => {
    const response = await api.post<ApiResponse<Workout[]>>('/ai/workout-plan', preferences);
    return response.data.data;
  },
};
