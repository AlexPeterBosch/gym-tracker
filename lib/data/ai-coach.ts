import { Workout, WorkoutExercise } from './types';
import { workoutStorage } from './storage';
import { EXERCISES } from './exercises';

// Epley formula for 1RM calculation
export function calculate1RM(weight: number, reps: number): number {
  if (reps <= 1) return weight;
  return Math.round(weight * (1 + reps / 30));
}

// Brzycki formula alternative
export function calculate1RMBryzycki(weight: number, reps: number): number {
  if (reps <= 1) return weight;
  return Math.round(weight * (36 / (37 - reps)));
}

export function get1RMRange(weight: number, reps: number): [number, number] {
  return [
    calculate1RMBryzycki(weight, reps),
    calculate1RM(weight, reps)
  ];
}

// Calculate estimated 1RM from workout history
export function getExercise1RMHistory(
  exerciseId: string,
  workoutHistory: Workout[]
): Array<{ date: string; estimated1RM: number }> {
  const history: Array<{ date: string; estimated1RM: number }> = [];

  workoutHistory.forEach(workout => {
    const exercise = workout.exercises.find(ex => ex.exerciseId === exerciseId);
    if (exercise) {
      const heaviestSet = exercise.sets.reduce((max, set) => 
        set.weight > max.weight ? set : max
      );
      
      if (heaviestSet.reps >= 1) {
        const estimated1RM = calculate1RM(heaviestSet.weight, heaviestSet.reps);
        history.push({
          date: workout.date,
          estimated1RM,
        });
      }
    }
  });

  return history.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}

// Calculate total volume for a workout
export function calculateWorkoutVolume(workout: Workout): number {
  return workout.exercises.reduce((totalVolume, exercise) => {
    return totalVolume + exercise.sets.reduce((exerciseVolume, set) => {
      return set.completed ? exerciseVolume + (set.weight * set.reps) : exerciseVolume;
    }, 0);
  }, 0);
}

// Get volume history for an exercise
export function getExerciseVolumeHistory(
  exerciseId: string,
  workoutHistory: Workout[]
): Array<{ date: string; volume: number }> {
  const history: Array<{ date: string; volume: number }> = [];

  workoutHistory.forEach(workout => {
    const exercise = workout.exercises.find(ex => ex.exerciseId === exerciseId);
    if (exercise) {
      const volume = exercise.sets.reduce((total, set) => 
        set.completed ? total + (set.weight * set.reps) : total
      , 0);
      
      if (volume > 0) {
        history.push({
          date: workout.date,
          volume,
        });
      }
    }
  });

  return history.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}

// Calculate training frequency
export function getWeeklyTrainingFrequency(workoutHistory: Workout[]): Array<{
  week: string;
  sessions: number;
  volume: number;
}> {
  const weeklyData: { [week: string]: { sessions: number; volume: number } } = {};

  workoutHistory.forEach(workout => {
    const date = new Date(workout.date);
    const weekStart = new Date(date);
    weekStart.setDate(date.getDate() - date.getDay());
    const weekString = weekStart.toISOString().split('T')[0];

    if (!weeklyData[weekString]) {
      weeklyData[weekString] = { sessions: 0, volume: 0 };
    }

    weeklyData[weekString].sessions += 1;
    weeklyData[weekString].volume += calculateWorkoutVolume(workout);
  });

  return Object.entries(weeklyData)
    .map(([week, data]) => ({
      week,
      sessions: data.sessions,
      volume: data.volume,
    }))
    .sort((a, b) => new Date(a.week).getTime() - new Date(b.week).getTime());
}

// Get muscle group distribution
export function getMuscleGroupDistribution(workout: Workout): { [key: string]: number } {
  const distribution: { [key: string]: number } = {};

  workout.exercises.forEach(exercise => {
    const exerciseData = EXERCISES.find(ex => ex.id === exercise.exerciseId);
    if (exerciseData) {
      const exerciseVolume = exercise.sets.reduce((total, set) => 
        set.completed ? total + (set.weight * set.reps) : total
      , 0);

      exerciseData.muscleGroups.forEach(muscle => {
        distribution[muscle] = (distribution[muscle] || 0) + exerciseVolume;
      });
    }
  });

  return distribution;
}

// Get exercise recommendations based on weaknesses
export function getExerciseRecommendations(
  workoutHistory: Workout[]
): Array<{
  exercise: string;
  reason: string;
  priority: 'high' | 'medium' | 'low';
}> {
  if (workoutHistory.length === 0) {
    return [
      { exercise: 'Squat', reason: 'Foundation compound movement', priority: 'high' },
      { exercise: 'Bench Press', reason: 'Upper body pressing strength', priority: 'high' },
      { exercise: 'Deadlift', reason: 'Posterior chain development', priority: 'high' },
    ];
  }

  const recommendations: Array<{
    exercise: string;
    reason: string;
    priority: 'high' | 'medium' | 'low';
  }> = [];

  // Calculate frequency of exercise targeting each muscle group
  const muscleGroupFrequency: { [key: string]: number } = {};

  workoutHistory.forEach(workout => {
    workout.exercises.forEach(exercise => {
      const exerciseData = EXERCISES.find(ex => ex.id === exercise.exerciseId);
      if (exerciseData) {
        exerciseData.muscleGroups.forEach(muscle => {
          muscleGroupFrequency[muscle] = (muscleGroupFrequency[muscle] || 0) + 1;
        });
      }
    });
  });

  // Check for imbalances
  const chestVolume = muscleGroupFrequency['Chest'] || 0;
  const backVolume = muscleGroupFrequency['Back'] || 0;
  const legVolume = muscleGroupFrequency['Quadriceps'] || 0;
  const shoulderVolume = muscleGroupFrequency['Shoulders'] || 0;

  if (chestVolume < backVolume * 0.8) {
    recommendations.push({
      exercise: 'Bench Press variations',
      reason: 'Chest volume significantly lower than back training',
      priority: 'high',
    });
  }

  if (legVolume < chestVolume * 0.7) {
    recommendations.push({
      exercise: 'Squats or Leg Press',
      reason: 'Leg training volume disproportionately low',
      priority: 'high',
    });
  }

  if (shoulderVolume < chestVolume * 0.5) {
    recommendations.push({
      exercise: 'Overhead Press',
      reason: 'Shoulder-focused training may be lacking',
      priority: 'medium',
    });
  }

  return recommendations.slice(0, 3); // Return top 3 recommendations
}

// Generate AI insights
export function generateAIInsights(
  workoutHistory: Workout[],
  recentWorkouts: Workout[]
): Array<{
  type: 'improvement' | 'warning' | 'recommendation';
  title: string;
  message: string;
  data?: any;
}> {
  const insights: Array<{
    type: 'improvement' | 'warning' | 'recommendation';
    title: string;
    message: string;
    data?: any;
  }> = [];

  if (workoutHistory.length === 0) {
    insights.push({
      type: 'recommendation',
      title: 'Start Tracking Your First Workout',
      message: 'Log your first workout to begin building your training history and receive personalized insights.',
    });
    return insights;
  }

  // Recent workout frequency analysis
  const weeklyFrequency = getWeeklyTrainingFrequency(recentWorkouts);
  if (weeklyFrequency.length > 0) {
    const lastWeek = weeklyFrequency[weeklyFrequency.length - 1];
    
    if (lastWeek.sessions < 2) {
      insights.push({
        type: 'warning',
        title: 'Low Weekly Volume',
        message: `You completed only ${lastWeek.sessions} workout${lastWeek.sessions === 1 ? '' : 's'} this week. Aim for 3-4 sessions for optimal progress.`,
        data: weeklyFrequency,
      });
    }

    if (weeklyFrequency.length >= 2) {
      const avgSessions = weeklyFrequency.reduce((sum, week) => sum + week.sessions, 0) / weeklyFrequency.length;
      if (lastWeek.sessions >= avgSessions + 1) {
        insights.push({
          type: 'improvement',
          title: 'Increased Training Frequency',
          message: `Great job increasing your training frequency to ${lastWeek.sessions} sessions this week!`,
          data: { previous: avgSessions, current: lastWeek.sessions },
        });
      }
    }
  }

  // Exercise performance trends
  const exercises = EXERCISES.slice(0, 5); // Use first 5 exercises for analysis
  exercises.forEach(exercise => {
    const history = getExercise1RMHistory(exercise.id, workoutHistory);
    if (history.length >= 3) {
      const recent = history.slice(-3);
      const old = history.slice(-6, -3);
      
      if (recent.length >= 2 && old.length >= 2) {
        const recentAvg = recent.reduce((sum, h) => sum + h.estimated1RM, 0) / recent.length;
        const oldAvg = old.reduce((sum, h) => sum + h.estimated1RM, 0) / old.length;
        
        const improvement = ((recentAvg - oldAvg) / oldAvg) * 100;
        
        if (improvement > 5) {
          insights.push({
            type: 'improvement',
            title: `${exercise.name} Progress`,
            message: `Your ${exercise.name.toLowerCase()} strength has improved by ${improvement.toFixed(1)}% over the past month!`,
            data: { exercise: exercise.id, improvement },
          });
        }
      }
    }
  });

  // Exercise recommendations
  const recommendations = getExerciseRecommendations(workoutHistory);
  recommendations.forEach(rec => {
    insights.push({
      type: 'recommendation',
      title: rec.exercise,
      message: rec.reason,
      data: { priority: rec.priority },
    });
  });

  return insights;
}

// Calculate training stats
export function calculateTrainingStats(workoutHistory: Workout[]) {
  if (workoutHistory.length === 0) {
    return {
      totalWorkouts: 0,
      totalVolume: 0,
      currentStreak: 0,
      longestStreak: 0,
      avgVolumePerSession: 0,
      lastWorkoutDate: null,
    };
  }

  const totalVolume = workoutHistory.reduce((sum, workout) => 
    sum + calculateWorkoutVolume(workout), 0
  );

  const totalWorkouts = workoutHistory.length;
  const avgVolumePerSession = totalVolume / totalWorkouts;

  // Calculate streaks
  const workoutsByDate = workoutHistory
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  let currentStreak = 0;
  let longestStreak = 0;
  let consecutiveDays = 0;
  let lastDate: Date | null = null;

  workoutsByDate.forEach((workout, index) => {
    const workoutDate = new Date(workout.date);
    
    if (index === 0) {
      currentStreak = 1;
      longestStreak = 1;
      consecutiveDays = 1;
      lastDate = workoutDate;
    } else if (lastDate) {
      const daysDiff = Math.floor(
        (lastDate.getTime() - workoutDate.getTime()) / (1000 * 60 * 60 * 24)
      );
      
      if (daysDiff === 1) {
        consecutiveDays++;
        if (index === 0 || index === 1) { // Recent workouts count for current streak
          currentStreak = consecutiveDays;
        }
        longestStreak = Math.max(longestStreak, consecutiveDays);
      } else {
        consecutiveDays = 1;
      }
      lastDate = workoutDate;
    }
  });

  return {
    totalWorkouts,
    totalVolume,
    currentStreak,
    longestStreak,
    avgVolumePerSession: Math.round(avgVolumePerSession),
    lastWorkoutDate: workoutsByDate[0]?.date || null,
  };
}