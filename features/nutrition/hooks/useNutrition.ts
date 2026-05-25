import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { nutritionService } from '@/services/nutrition.service';
import { QueryKeys } from '@/constants/config';
import { useToast } from '@/hooks/useToast';
import type { NutritionEntry } from '../types';

export function useDailyLog(date: string) {
  return useQuery({
    queryKey: QueryKeys.nutrition.log(date),
    queryFn: () => nutritionService.getDailyLog(date),
    enabled: !!date,
  });
}

export function useNutritionGoals() {
  return useQuery({
    queryKey: QueryKeys.nutrition.goals,
    queryFn: () => nutritionService.getGoals(),
  });
}

export function useFoodSearch(query: string) {
  return useQuery({
    queryKey: QueryKeys.nutrition.foods(query),
    queryFn: () => nutritionService.searchFoods(query),
    enabled: query.length > 1,
    staleTime: 1000 * 60 * 10,
  });
}

export function useLogFood() {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (entry: Omit<NutritionEntry, 'id'>) => nutritionService.logFood(entry),
    onSuccess: (_, variables) => {
      const date = variables.loggedAt.split('T')[0];
      queryClient.invalidateQueries({ queryKey: QueryKeys.nutrition.log(date) });
      toast.success({ title: 'Food logged!' });
    },
    onError: () => {
      toast.error({ title: 'Failed to log food' });
    },
  });
}
