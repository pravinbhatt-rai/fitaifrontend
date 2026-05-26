import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { ExerciseInPlan, WorkoutPlan } from '@/services/workoutService';

export interface SetLog {
  weight_kg: number;
  reps: number;
}

export interface ExerciseLog {
  exercise_name: string;
  muscle_group: string;
  sets: SetLog[];
  duration_mins: number;
}

interface WorkoutState {
  activeSessionId: number | null;
  currentWorkoutPlan: WorkoutPlan | null;
  currentExerciseIndex: number;
  completedExercises: ExerciseLog[];
  currentSets: SetLog[];
  startTime: Date | null;
  isActive: boolean;
  isResting: boolean;
  restSecondsRemaining: number;
}

interface WorkoutActions {
  startSession: (sessionId: number, plan: WorkoutPlan) => void;
  completeSet: (set: SetLog) => void;
  finishExercise: () => void;
  nextExercise: () => void;
  startRest: (seconds: number) => void;
  tickRest: () => void;
  skipRest: () => void;
  completeSession: () => void;
  reset: () => void;
}

const initialState: WorkoutState = {
  activeSessionId: null,
  currentWorkoutPlan: null,
  currentExerciseIndex: 0,
  completedExercises: [],
  currentSets: [],
  startTime: null,
  isActive: false,
  isResting: false,
  restSecondsRemaining: 0,
};

export const useWorkoutStore = create<WorkoutState & WorkoutActions>()(
  immer((set) => ({
    ...initialState,

    startSession: (sessionId, plan) =>
      set((state) => {
        state.activeSessionId = sessionId;
        state.currentWorkoutPlan = plan;
        state.currentExerciseIndex = 0;
        state.completedExercises = [];
        state.currentSets = [];
        state.startTime = new Date();
        state.isActive = true;
        state.isResting = false;
      }),

    completeSet: (s) =>
      set((state) => {
        state.currentSets.push(s);
      }),

    finishExercise: () =>
      set((state) => {
        const plan = state.currentWorkoutPlan;
        if (!plan) return;
        const ex = plan.exercises[state.currentExerciseIndex];
        if (!ex) return;
        state.completedExercises.push({
          exercise_name: ex.name,
          muscle_group: ex.muscle_group,
          sets: [...state.currentSets],
          duration_mins: ex.rest_seconds / 60 + state.currentSets.length * 1.5,
        });
        state.currentSets = [];
      }),

    nextExercise: () =>
      set((state) => {
        state.currentExerciseIndex += 1;
        state.isResting = false;
        state.restSecondsRemaining = 0;
      }),

    startRest: (seconds) =>
      set((state) => {
        state.isResting = true;
        state.restSecondsRemaining = seconds;
      }),

    tickRest: () =>
      set((state) => {
        if (state.restSecondsRemaining > 0) {
          state.restSecondsRemaining -= 1;
        } else {
          state.isResting = false;
        }
      }),

    skipRest: () =>
      set((state) => {
        state.isResting = false;
        state.restSecondsRemaining = 0;
      }),

    completeSession: () =>
      set((state) => {
        state.isActive = false;
      }),

    reset: () =>
      set((state) => {
        Object.assign(state, initialState);
      }),
  })),
);
