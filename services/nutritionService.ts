import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from './api';
import { API } from '@/constants/api';
import { Config, QueryKeys } from '@/constants/config';
import { useAuthStore } from '@/store/auth.store';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface FoodLogEntry {
  id: number;
  food_name: string;
  meal_type: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  fiber_g: number;
  sugar_g: number;
  weight_grams: number | null;
  logged_at: string;
}

export interface NutritionToday {
  date: string;
  goals: {
    calories: number;
    protein_g: number;
    carbs_g: number;
    fat_g: number;
    fiber_g: number;
    water_ml: number;
  };
  logs: {
    breakfast: FoodLogEntry[];
    lunch: FoodLogEntry[];
    dinner: FoodLogEntry[];
    snacks: FoodLogEntry[];
  };
  totals: {
    calories: number;
    protein_g: number;
    carbs_g: number;
    fat_g: number;
    fiber_g: number;
  };
  remaining: {
    calories: number;
    protein_g: number;
    carbs_g: number;
    fat_g: number;
  };
  progress_pct: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
  water_ml_today: number;
  water_goal_ml: number;
}

export interface FoodAnalysis {
  food_name: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  fiber_g: number;
  sugar_g: number;
  serving_size_g: number;
  confidence: number;
  notes: string;
}

export interface LogFoodResponse {
  analysis: FoodAnalysis;
  log_id: number;
  meal_type: string;
}

// ── API calls ─────────────────────────────────────────────────────────────────

async function fetchNutritionToday(): Promise<NutritionToday> {
  const res = await api.get<NutritionToday>(API.nutrition.today);
  return res.data;
}

async function fetchNutritionHistory(days: number) {
  const res = await api.get(API.nutrition.history, { params: { days } });
  return res.data as Array<{
    date: string;
    calories: number;
    protein_g: number;
    carbs_g: number;
    fat_g: number;
    adherence_pct: number;
  }>;
}

async function logFoodText(payload: {
  description: string;
  weight_grams?: number;
  meal_type?: string;
}): Promise<LogFoodResponse> {
  const res = await api.post<LogFoodResponse>(API.nutrition.logText, payload);
  return res.data;
}

async function logFoodImage(formData: FormData): Promise<LogFoodResponse> {
  // Use native fetch instead of axios — axios doesn't include the multipart boundary
  // when you manually set Content-Type, causing the server to reject the upload.
  const token = useAuthStore.getState().token;
  const response = await fetch(`${Config.apiUrl}${API.nutrition.logImage}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      // No Content-Type — fetch sets it automatically with the correct boundary
    },
    body: formData,
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({ detail: `HTTP ${response.status}` }));
    throw new Error((err as any).detail ?? `Upload failed: ${response.status}`);
  }
  return response.json() as Promise<LogFoodResponse>;
}

async function deleteFoodLog(id: number): Promise<void> {
  await api.delete(API.nutrition.deleteLog(id));
}

async function logWater(amount_ml: number): Promise<{ total_today_ml: number; goal_ml: number; pct: number }> {
  const res = await api.post(API.health.water, { amount_ml });
  return res.data;
}

// ── Hooks ─────────────────────────────────────────────────────────────────────

export function useNutritionToday() {
  return useQuery({
    queryKey: QueryKeys.nutrition.today,
    queryFn: fetchNutritionToday,
    staleTime: 1000 * 60 * 2,
  });
}

export function useNutritionHistory(days: number = 7) {
  return useQuery({
    queryKey: QueryKeys.nutrition.history(days),
    queryFn: () => fetchNutritionHistory(days),
    staleTime: 1000 * 60 * 10,
  });
}

export function useLogFoodText() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: logFoodText,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QueryKeys.nutrition.today });
    },
  });
}

export function useLogFoodImage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: logFoodImage,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QueryKeys.nutrition.today });
    },
  });
}

export function useDeleteFoodLog() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteFoodLog,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QueryKeys.nutrition.today });
    },
  });
}

export function useLogWater() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: logWater,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QueryKeys.nutrition.today });
      qc.invalidateQueries({ queryKey: QueryKeys.health.summary });
    },
  });
}
