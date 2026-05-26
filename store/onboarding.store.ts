import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { Goal, ActivityLevel, Sex, Equipment } from '@/types/user';

export interface OnboardingData {
  goal: Goal | null;
  name: string;
  age: string;
  sex: Sex | null;
  weight_kg: string;
  weight_unit: 'kg' | 'lbs';
  height_cm: string;
  height_unit: 'cm' | 'ft';
  height_ft: string;
  height_in: string;
  activity_level: ActivityLevel | null;
  wake_time: string;
  equipment: Equipment[];
  email: string;
  password: string;
  confirm_password: string;
}

interface OnboardingActions {
  setField: <K extends keyof OnboardingData>(key: K, value: OnboardingData[K]) => void;
  toggleEquipment: (item: Equipment) => void;
  reset: () => void;
}

const initialData: OnboardingData = {
  goal: null,
  name: '',
  age: '',
  sex: null,
  weight_kg: '',
  weight_unit: 'kg',
  height_cm: '',
  height_unit: 'cm',
  height_ft: '',
  height_in: '',
  activity_level: null,
  wake_time: '07:00',
  equipment: [],
  email: '',
  password: '',
  confirm_password: '',
};

export const useOnboardingStore = create<OnboardingData & OnboardingActions>()(
  immer((set) => ({
    ...initialData,

    setField: (key, value) =>
      set((state) => {
        (state as OnboardingData)[key] = value;
      }),

    toggleEquipment: (item) =>
      set((state) => {
        const idx = state.equipment.indexOf(item);
        if (idx === -1) {
          state.equipment.push(item);
        } else {
          state.equipment.splice(idx, 1);
        }
      }),

    reset: () =>
      set((state) => {
        Object.assign(state, initialData);
      }),
  })),
);
