export interface Macros {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  sugar?: number;
}

export interface FoodItem {
  id: string;
  name: string;
  brand?: string;
  servingSize: number;
  servingUnit: string;
  macros: Macros;
  barcode?: string;
}

export interface NutritionEntry {
  id: string;
  food: FoodItem;
  servings: number;
  meal: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  loggedAt: string;
}

export interface NutritionLog {
  id: string;
  date: string;
  entries: NutritionEntry[];
  totals: Macros;
}

export interface NutritionGoals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}
