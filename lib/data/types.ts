export interface Exercise {
  id: string;
  name: string;
  muscleGroups: string[];
  equipment: string;
  instructions: string[];
  tips?: string[];
}

export interface WorkoutSet {
  id: string;
  weight: number;
  reps: number;
  rpe?: number;
  completed: boolean;
  timestamp?: number;
}

export interface WorkoutExercise {
  id: string;
  exerciseId: string;
  sets: WorkoutSet[];
  notes?: string;
  completed: boolean;
  timestamp?: number;
}

export interface Workout {
  id: string;
  name: string;
  exercises: WorkoutExercise[];
  date: string;
  duration: number;
  completed: boolean;
  templateId?: string;
  notes?: string;
}

export interface WorkoutTemplate {
  id: string;
  name: string;
  description: string;
  exercises: {
    exerciseId: string;
    sets: number;
    repRange: string;
  }[];
  category: 'push' | 'pull' | 'legs' | 'full' | 'custom';
}

export interface PersonalRecord {
  exerciseId: string;
  weight: number;
  reps: number;
  date: string;
  workoutId: string;
}