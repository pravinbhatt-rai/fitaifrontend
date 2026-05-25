export type FitnessGoal = 'lose_weight' | 'build_muscle' | 'maintain' | 'improve_endurance';
export type ActivityLevel = 'sedentary' | 'lightly_active' | 'moderately_active' | 'very_active' | 'extremely_active';

export interface ProfileStats {
  workoutsCompleted: number;
  totalDuration: number;
  streakDays: number;
  caloriesBurned: number;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  dateOfBirth?: string;
  height?: number;
  weight?: number;
  fitnessGoal?: FitnessGoal;
  activityLevel?: ActivityLevel;
  stats: ProfileStats;
}
