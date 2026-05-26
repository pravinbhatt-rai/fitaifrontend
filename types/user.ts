export type Goal = 'lose_weight' | 'build_muscle' | 'stay_fit' | 'improve_health';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
export type Sex = 'male' | 'female' | 'other';
export type Equipment = 'none' | 'dumbbells' | 'barbell' | 'resistance_bands' | 'pull_up_bar' | 'full_gym';

export interface User {
  id: number;
  email: string;
  name: string;
  age: number;
  weight_kg: number;
  height_cm: number;
  sex: Sex;
  goal: Goal;
  activity_level: ActivityLevel;
  wake_time: string;
  equipment: Equipment[];
  xp: number;
  level: number;
  created_at: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  name: string;
  age: number;
  weight_kg: number;
  height_cm: number;
  sex: Sex;
  goal: Goal;
  activity_level: ActivityLevel;
  wake_time: string;
  equipment: Equipment[];
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}
