import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { workoutService } from '@/services/workout.service';
import { QueryKeys } from '@/constants/config';
import { useToast } from '@/hooks/useToast';
import type { WorkoutSession } from '../types';

export function useWorkouts(page = 1) {
  return useQuery({
    queryKey: QueryKeys.workouts.list({ page }),
    queryFn: () => workoutService.getWorkouts(page),
  });
}

export function useWorkout(id: string) {
  return useQuery({
    queryKey: QueryKeys.workouts.detail(id),
    queryFn: () => workoutService.getWorkoutById(id),
    enabled: !!id,
  });
}

export function useWorkoutHistory() {
  return useQuery({
    queryKey: QueryKeys.workouts.history,
    queryFn: () => workoutService.getHistory(),
  });
}

export function useLogWorkoutSession() {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: ({ workoutId, session }: { workoutId: string; session: Omit<WorkoutSession, 'id'> }) =>
      workoutService.logSession(workoutId, session),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QueryKeys.workouts.history });
      toast.success({ title: 'Workout logged!', description: 'Great job crushing that session.' });
    },
    onError: () => {
      toast.error({ title: 'Failed to log workout' });
    },
  });
}
