export type MuscleGroup =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'legs'
  | 'glutes'
  | 'core'
  | 'cardio';

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export interface Exercise {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  difficulty: Difficulty;
  description: string;
  imageUrl?: string;
  videoUrl?: string;
}

export interface WorkoutSet {
  reps: number;
  weight?: number;
  duration?: number;
  restSeconds: number;
}

export interface WorkoutExercise {
  exercise: Exercise;
  sets: WorkoutSet[];
  notes?: string;
}

export interface Workout {
  id: string;
  name: string;
  description?: string;
  difficulty: Difficulty;
  estimatedDuration: number;
  exercises: WorkoutExercise[];
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface WorkoutSession {
  id: string;
  workoutId: string;
  workout: Workout;
  completedAt: string;
  durationSeconds: number;
  caloriesBurned?: number;
  notes?: string;
}
