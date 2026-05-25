import { api } from './api';
import type { ApiResponse } from '@/types/api';
import type { NutritionLog, FoodItem, NutritionGoals } from '@/features/nutrition/types';

export const nutritionService = {
  getDailyLog: async (date: string): Promise<NutritionLog> => {
    const response = await api.get<ApiResponse<NutritionLog>>('/nutrition/log', {
      params: { date },
    });
    return response.data.data;
  },

  logFood: async (entry: Omit<NutritionLog['entries'][0], 'id'>): Promise<NutritionLog> => {
    const response = await api.post<ApiResponse<NutritionLog>>('/nutrition/log', entry);
    return response.data.data;
  },

  removeFood: async (logId: string, entryId: string): Promise<void> => {
    await api.delete(`/nutrition/log/${logId}/entries/${entryId}`);
  },

  searchFoods: async (query: string, page = 1): Promise<FoodItem[]> => {
    const response = await api.get<ApiResponse<FoodItem[]>>('/nutrition/foods/search', {
      params: { q: query, page },
    });
    return response.data.data;
  },

  getFoodById: async (id: string): Promise<FoodItem> => {
    const response = await api.get<ApiResponse<FoodItem>>(`/nutrition/foods/${id}`);
    return response.data.data;
  },

  getGoals: async (): Promise<NutritionGoals> => {
    const response = await api.get<ApiResponse<NutritionGoals>>('/nutrition/goals');
    return response.data.data;
  },

  updateGoals: async (goals: Partial<NutritionGoals>): Promise<NutritionGoals> => {
    const response = await api.put<ApiResponse<NutritionGoals>>('/nutrition/goals', goals);
    return response.data.data;
  },

  getAIMealPlan: async (preferences: Record<string, unknown>): Promise<FoodItem[][]> => {
    const response = await api.post<ApiResponse<FoodItem[][]>>('/ai/meal-plan', preferences);
    return response.data.data;
  },
};
