import { Workout, WorkoutTemplate, PersonalRecord } from './types';

const STORAGE_KEYS = {
  WORKOUTS: 'gym_tracker_workouts',
  TEMPLATES: 'gym_tracker_templates',
  RECORDS: 'gym_tracker_records',
  USER_PREFERENCES: 'gym_tracker_preferences',
} as const;

// Generic type-safe localStorage helpers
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

function addToStorage<T>(key: string, item: T): void {
  const items = getFromStorage<T[]>(key, []);
  items.push(item);
  setToStorage(key, items);
}

function updateInStorage<T extends { id: string }>(
  key: string,
  id: string,
  updates: Partial<T>
): void {
  const items = getFromStorage<T[]>(key, []);
  const index = items.findIndex(item => item.id === id);
  if (index !== -1) {
    items[index] = { ...items[index], ...updates };
    setToStorage(key, items);
  }
}

function removeFromStorage<T extends { id: string }>(key: string, id: string): void {
  const items = getFromStorage<T[]>(key, []);
  const filtered = items.filter(item => item.id !== id);
  setToStorage(key, filtered);
}

// Workout storage
export const workoutStorage = {
  getAll: (): Workout[] => getFromStorage(STORAGE_KEYS.WORKOUTS, []),
  
  getById: (id: string): Workout | undefined => {
    const workouts = workoutStorage.getAll();
    return workouts.find(workout => workout.id === id);
  },
  
  getRecent: (count: number = 10): Workout[] => {
    const workouts = workoutStorage.getAll();
    return workouts
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, count);
  },
  
  addWorkout: (workout: Workout): void => {
    addToStorage(STORAGE_KEYS.WORKOUTS, workout);
  },
  
  updateWorkout: (id: string, updates: Partial<Workout>): void => {
    updateInStorage<Workout>(STORAGE_KEYS.WORKOUTS, id, updates);
  },
  
  deleteWorkout: (id: string): void => {
    removeFromStorage<Workout>(STORAGE_KEYS.WORKOUTS, id);
  },
  
  getByDateRange: (startDate: string, endDate: string): Workout[] => {
    const workouts = workoutStorage.getAll();
    return workouts.filter(workout => {
      const workoutDate = new Date(workout.date);
      return workoutDate >= new Date(startDate) && workoutDate <= new Date(endDate);
    });
  },
};

// Template storage
export const templateStorage = {
  getAll: (): WorkoutTemplate[] => getFromStorage(STORAGE_KEYS.TEMPLATES, []),
  
  addTemplate: (template: WorkoutTemplate): void => {
    addToStorage(STORAGE_KEYS.TEMPLATES, template);
  },
  
  updateTemplate: (id: string, updates: Partial<WorkoutTemplate>): void => {
    updateInStorage<WorkoutTemplate>(STORAGE_KEYS.TEMPLATES, id, updates);
  },
  
  deleteTemplate: (id: string): void => {
    removeFromStorage<WorkoutTemplate>(STORAGE_KEYS.TEMPLATES, id);
  },
};

// Personal record storage
export const personalRecordStorage = {
  getAll: (): PersonalRecord[] => getFromStorage(STORAGE_KEYS.RECORDS, []),
  
  getByExercise: (exerciseId: string): PersonalRecord[] => {
    const records = personalRecordStorage.getAll();
    return records
      .filter(record => record.exerciseId === exerciseId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  },
  
  addRecord: (record: PersonalRecord): void => {
    const existingRecords = personalRecordStorage.getAll();
    const exerciseRecords = existingRecords.filter(
      r => r.exerciseId === record.exerciseId
    );
    
    // Only add if it's actually a PR or no existing record
    const isPr = exerciseRecords.every(r => record.weight > r.weight);
    if (isPr || exerciseRecords.length === 0) {
      addToStorage(STORAGE_KEYS.RECORDS, record);
    }
  },
  
  getMaxRecord: (exerciseId: string): PersonalRecord | undefined => {
    const records = personalRecordStorage.getByExercise(exerciseId);
    return records.reduce(
      (max, record) => (record.weight > max.weight ? record : max),
      records[0]
    );
  },
};

// User preferences
export const userPreferences = {
  get: () => getFromStorage(STORAGE_KEYS.USER_PREFERENCES, {
    restTimer: 90, // seconds
    weightUnit: 'kg',
    theme: 'dark',
    rpeEnabled: true,
  }),
  
  set: (preferences: any) => {
    setToStorage(STORAGE_KEYS.USER_PREFERENCES, preferences);
  },
};

// Cleanup utilities
export const storageCleanup = {
  clearAll: (): void => {
    if (typeof window === 'undefined') return;
    Object.values(STORAGE_KEYS).forEach(key => {
      window.localStorage.removeItem(key);
    });
  },
  
  clearWorkouts: (): void => {
    if (typeof window === 'undefined') return;
    window.localStorage.removeItem(STORAGE_KEYS.WORKOUTS);
  },
};

// Migration utilities
export const storageMigration = {
  backup: (): string => {
    const data = {
      workouts: workoutStorage.getAll(),
      templates: templateStorage.getAll(),
      records: personalRecordStorage.getAll(),
      preferences: userPreferences.get(),
    };
    
    return btoa(JSON.stringify(data));
  },
  
  restore: (backupData: string): boolean => {
    try {
      const data = JSON.parse(atob(backupData));
      
      if (data.workouts) setToStorage(STORAGE_KEYS.WORKOUTS, data.workouts);
      if (data.templates) setToStorage(STORAGE_KEYS.TEMPLATES, data.templates);
      if (data.records) setToStorage(STORAGE_KEYS.RECORDS, data.records);
      if (data.preferences) setToStorage(STORAGE_KEYS.USER_PREFERENCES, data.preferences);
      
      return true;
    } catch (error) {
      console.error('Failed to restore backup:', error);
      return false;
    }
  },
};