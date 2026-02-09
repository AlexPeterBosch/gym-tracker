import { WorkoutTemplate } from './types';

export const WORKOUT_TEMPLATES: WorkoutTemplate[] = [
  {
    id: 'push',
    name: 'Push Workout',
    description: 'Focus on chest, shoulders, and triceps',
    category: 'push',
    exercises: [
      { exerciseId: 'bench-press', sets: 4, repRange: '6-8' },
      { exerciseId: 'shoulder-press', sets: 3, repRange: '8-10' },
      { exerciseId: 'incline-press', sets: 3, repRange: '8-12' },
      { exerciseId: 'tricep-pushdown', sets: 3, repRange: '10-15' },
      { exerciseId: 'bicep-curl', sets: 2, repRange: '8-12' },
    ],
  },
  {
    id: 'pull',
    name: 'Pull Workout',
    description: 'Focus on back and biceps',
    category: 'pull',
    exercises: [
      { exerciseId: 'deadlift', sets: 3, repRange: '4-6' },
      { exerciseId: 'barbell-row', sets: 4, repRange: '6-8' },
      { exerciseId: 'lat-pulldown', sets: 3, repRange: '8-12' },
      { exerciseId: 'chin-ups', sets: 3, repRange: 'AMRAP' },
      { exerciseId: 'bicep-curl', sets: 3, repRange: '8-12' },
    ],
  },
  {
    id: 'legs',
    name: 'Leg Workout',
    description: 'Complete lower body training',
    category: 'legs',
    exercises: [
      { exerciseId: 'squat', sets: 4, repRange: '6-8' },
      { exerciseId: 'leg-press', sets: 3, repRange: '10-12' },
      { exerciseId: 'deadlift', sets: 3, repRange: '4-6' },
      { exerciseId: 'bicep-curl', sets: 2, repRange: '12-15' },
    ],
  },
  {
    id: 'full-body',
    name: 'Full Body Routine',
    description: 'Complete full body workout',
    category: 'full',
    exercises: [
      { exerciseId: 'squat', sets: 3, repRange: '8-10' },
      { exerciseId: 'bench-press', sets: 3, repRange: '8-10' },
      { exerciseId: 'deadlift', sets: 3, repRange: '5-6' },
      { exerciseId: 'overhead-press', sets: 3, repRange: '8-10' },
      { exerciseId: 'barbell-row', sets: 3, repRange: '8-10' },
    ],
  },
];

export function getTemplateById(id: string): WorkoutTemplate | undefined {
  return WORKOUT_TEMPLATES.find(template => template.id === id);
}

export function getAllTemplates(): WorkoutTemplate[] {
  return WORKOUT_TEMPLATES;
}