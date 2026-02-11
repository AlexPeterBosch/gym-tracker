import { generateId } from '@/lib/utils';

export interface Meal {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  photo?: string; // base64
  timestamp: string;
}

export interface DailyNutrition {
  date: string; // YYYY-MM-DD
  meals: Meal[];
  calorieGoal: number;
  proteinGoal: number;
  carbsGoal: number;
  fatGoal: number;
}

const STORAGE_KEYS = {
  NUTRITION: 'gym_tracker_nutrition',
  NUTRITION_GOALS: 'gym_tracker_nutrition_goals',
} as const;

function getFromStorage<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue;
  try {
    const item = window.localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error(`Error reading ${key} from localStorage:`, error);
    return defaultValue;
  }
}

function setToStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error saving ${key} to localStorage:`, error);
  }
}

function getTodayKey(): string {
  return new Date().toISOString().split('T')[0];
}

export const defaultGoals = {
  calorieGoal: 2500,
  proteinGoal: 180,
  carbsGoal: 280,
  fatGoal: 80,
};

export const nutritionGoals = {
  get: () => getFromStorage(STORAGE_KEYS.NUTRITION_GOALS, defaultGoals),
  set: (goals: typeof defaultGoals) => setToStorage(STORAGE_KEYS.NUTRITION_GOALS, goals),
};

export const nutritionStorage = {
  getAllDays: (): DailyNutrition[] => getFromStorage(STORAGE_KEYS.NUTRITION, []),

  getDay: (date?: string): DailyNutrition => {
    const key = date || getTodayKey();
    const days = nutritionStorage.getAllDays();
    const existing = days.find(d => d.date === key);
    if (existing) return existing;
    const goals = nutritionGoals.get();
    return { date: key, meals: [], ...goals };
  },

  addMeal: (meal: Omit<Meal, 'id' | 'timestamp'>): Meal => {
    const newMeal: Meal = {
      ...meal,
      id: generateId(),
      timestamp: new Date().toISOString(),
    };
    const todayKey = getTodayKey();
    const days = nutritionStorage.getAllDays();
    const dayIndex = days.findIndex(d => d.date === todayKey);

    if (dayIndex !== -1) {
      days[dayIndex].meals.push(newMeal);
    } else {
      const goals = nutritionGoals.get();
      days.push({ date: todayKey, meals: [newMeal], ...goals });
    }

    setToStorage(STORAGE_KEYS.NUTRITION, days);
    return newMeal;
  },

  removeMeal: (mealId: string): void => {
    const todayKey = getTodayKey();
    const days = nutritionStorage.getAllDays();
    const dayIndex = days.findIndex(d => d.date === todayKey);
    if (dayIndex !== -1) {
      days[dayIndex].meals = days[dayIndex].meals.filter(m => m.id !== mealId);
      setToStorage(STORAGE_KEYS.NUTRITION, days);
    }
  },

  getTodayTotals: () => {
    const day = nutritionStorage.getDay();
    return {
      calories: day.meals.reduce((sum, m) => sum + m.calories, 0),
      protein: day.meals.reduce((sum, m) => sum + m.protein, 0),
      carbs: day.meals.reduce((sum, m) => sum + m.carbs, 0),
      fat: day.meals.reduce((sum, m) => sum + m.fat, 0),
    };
  },
};
