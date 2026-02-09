import { Exercise } from './types';

export const EXERCISES: Exercise[] = [
  // Chest
  {
    id: 'bench-press',
    name: 'Barbell Bench Press',
    muscleGroups: ['Chest', 'Triceps', 'Shoulders'],
    equipment: 'Barbell',
    instructions: [
      'Lie flat on bench with eyes under the bar',
      'Grip bar slightly wider than shoulder width',
      'Lower bar to chest with control',
      'Press bar up explosively to starting position',
    ],
    tips: ['Keep feet flat on floor', 'Arch back slightly', 'Drive feet into ground'],
  },
  {
    id: 'incline-press',
    name: 'Dumbbell Incline Press',
    muscleGroups: ['Chest', 'Shoulders'],
    equipment: 'Dumbbells',
    instructions: [
      'Set bench to 30-45 degree incline',
      'Start with dumbbells at shoulder level',
      'Press dumbbells up and slightly inward',
      'Lower with control to starting position',
    ],
  },
  
  // Back
  {
    id: 'deadlift',
    name: 'Barbell Deadlift',
    muscleGroups: ['Back', 'Glutes', 'Hamstrings', 'Traps'],
    equipment: 'Barbell',
    instructions: [
      'Stand with feet hip-width apart',
      'Bend at hips and knees to grip bar',
      'Keep back straight and chest up',
      'Lift by extending hips and knees simultaneously',
    ],
    tips: ['Keep bar close to body', 'Drive through heels', 'Engage lats'],
  },
  {
    id: 'barbell-row',
    name: 'Barbell Row',
    muscleGroups: ['Back', 'Lats', 'Biceps'],
    equipment: 'Barbell',
    instructions: [
      'Bend at hips with slight knee bend',
      'Pull bar toward lower chest/stomach',
      'Squeeze shoulder blades together',
      'Lower bar with control',
    ],
  },
  {
    id: 'lat-pulldown',
    name: 'Lat Pulldown',
    muscleGroups: ['Back', 'Lats', 'Biceps'],
    equipment: 'Cable Machine',
    instructions: [
      'Sit with thighs secured under pads',
      'Pull bar down to upper chest',
      'Focus on pulling with lats',
      'Return bar slowly to starting position',
    ],
  },

  // Legs
  {
    id: 'squat',
    name: 'Barbell Back Squat',
    muscleGroups: ['Quadriceps', 'Glutes', 'Core'],
    equipment: 'Barbell',
    instructions: [
      'Rest bar on upper back/traps',
      'Stand with feet shoulder-width apart',
      'Lower down by sitting back and down',
      'Drive up through heels to starting position',
    ],
    tips: ['Keep knees tracking over toes', 'Maintain neutral spine', 'Brace core'],
  },
  {
    id: 'leg-press',
    name: 'Leg Press',
    muscleGroups: ['Quadriceps', 'Glutes'],
    equipment: 'Leg Press Machine',
    instructions: [
      'Sit in leg press with back flat against seat',
      'Place feet shoulder-width apart on footplate',
      'Lower footplate by bending knees to 90 degrees',
      'Press through heels to return to starting position',
    ],
  },

  // Shoulders
  {
    id: 'overhead-press',
    name: 'Barbell Overhead Press',
    muscleGroups: ['Shoulders', 'Triceps', 'Core'],
    equipment: 'Barbell',
    instructions: [
      'Start with bar at chest level',
      'Press bar straight overhead',
      'Lower bar back to chest level',
      'Keep core braced throughout',
    ],
    tips: ['Don\'t arch lower back', 'Keep elbows slightly forward', 'Control the descent'],
  },
  {
    id: 'shoulder-press',
    name: 'Dumbbell Shoulder Press',
    muscleGroups: ['Shoulders', 'Triceps'],
    equipment: 'Dumbbells',
    instructions: [
      'Start with dumbbells at shoulder level',
      'Press dumbbells straight overhead',
      'Lower dumbbells back to shoulder level',
      'Keep core engaged',
    ],
  },

  // Arms
  {
    id: 'bicep-curl',
    name: 'Barbell Bicep Curl',
    muscleGroups: ['Biceps'],
    equipment: 'Barbell',
    instructions: [
      'Stand with bar at arm\'s length',
      'Keep elbows close to body',
      'Curl bar up to chest level',
      'Lower with control to starting position',
    ],
    tips: ['Don\'t swing body', 'Focus on bicep contraction', 'Use controlled motion'],
  },
  {
    id: 'tricep-pushdown',
    name: 'Tricep Pushdown',
    muscleGroups: ['Triceps'],
    equipment: 'Cable Machine',
    instructions: [
      'Stand facing cable machine',
      'Push handle down to full arm extension',
      'Squeeze triceps at bottom',
      'Return to starting position under control',
    ],
  },
  {
    id: 'chin-ups',
    name: 'Pull-ups/Chin-ups',
    muscleGroups: ['Back', 'Biceps', 'Forearms'],
    equipment: 'Pull-up Bar',
    instructions: [
      'Hang from bar with palms facing away (pull-up) or toward you (chin-up)',
      'Pull body up until chin clears bar',
      'Lower with control to full arm extension',
    ],
    tips: ['Engage core throughout', 'Don\'t swing body', 'Full range of motion'],
  },
];

export function getExerciseById(id: string): Exercise | undefined {
  return EXERCISES.find(ex => ex.id === id);
}

export function getExercisesByMuscleGroup(muscleGroup: string): Exercise[] {
  return EXERCISES.filter(ex => 
    ex.muscleGroups.some(mg => mg.toLowerCase().includes(muscleGroup.toLowerCase()))
  );
}

export function getUniqueMuscleGroups(): string[] {
  const muscleGroups = new Set<string>();
  EXERCISES.forEach(exercise => {
    exercise.muscleGroups.forEach(mg => muscleGroups.add(mg));
  });
  return Array.from(muscleGroups).sort();
}