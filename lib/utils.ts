import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

export function formatDateTime(date: string | Date): string {
  return new Date(date).toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  
  if (hours > 0) {
    return `${hours}h ${minutes}m`
  }
  return `${minutes}m`
}

export function formatWeight(weight: number, unit: 'kg' | 'lbs' = 'kg'): string {
  return `${Math.round(weight)} ${unit}`
}

export function formatRpe(rpe?: number): string {
  if (!rpe || rpe === 0) return ''
  return `@ ${rpe}/10`
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2)
}

export function clamp(min: number, value: number, max: number): number {
  return Math.min(Math.max(min, value), max)
}

export function debounce<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout | null = null

  return (...args: Parameters<T>) => {
    if (timeoutId) {
      clearTimeout(timeoutId)
    }
    timeoutId = setTimeout(() => {
      func(...args)
      timeoutId = null
    }, delay)
  }
}

export function throttle<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let lastCall = 0
  return (...args: Parameters<T>) => {
    const now = Date.now()
    if (now - lastCall >= delay) {
      lastCall = now
      func(...args)
    }
  }
}

export function getTimeSince(date: string | Date): string {
  const now = new Date()
  const then = new Date(date)
  const diffMs = now.getTime() - then.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  
  if (diffDays === 0) {
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
    if (diffHours === 0) {
      const diffMinutes = Math.floor(diffMs / (1000 * 60))
      return `${diffMinutes}m ago`
    }
    return `${diffHours}h ago`
  }
  if (diffDays === 1) return 'yesterday'
  if (diffDays < 7) return `${diffDays}d ago`
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`
  if (diffDays < 365) return `${Math.floor(diffDays / 30)}mo ago`
  return `${Math.floor(diffDays / 365)}y ago`
}

export function getMuscleGroupColor(muscleGroup: string): string {
  const colors: { [key: string]: string } = {
    'Chest': 'bg-red-500',
    'Back': 'bg-blue-500',
    'Shoulders': 'bg-yellow-500',
    'Biceps': 'bg-green-500',
    'Triceps': 'bg-purple-500',
    'Quadriceps': 'bg-orange-500',
    'Hamstrings': 'bg-pink-500',
    'Glutes': 'bg-teal-500',
    'Lats': 'bg-cyan-500',
    'Traps': 'bg-indigo-500',
  }
  
  return colors[muscleGroup] || 'bg-gray-500'
}

export function calculateStrengthStandards(
  weight: number,
  exercise: string,
  gender: 'male' | 'female' = 'male'
): {
  beginner: number
  intermediate: number
  advanced: number
  elite: number
} {
  const multipliers = {
    'bench-press': {
      male: { beginner: 0.8, intermediate: 1.2, advanced: 1.4, elite: 1.8 },
      female: { beginner: 0.4, intermediate: 0.8, advanced: 1.0, elite: 1.4 },
    },
    'squat': {
      male: { beginner: 1.0, intermediate: 1.5, advanced: 2.0, elite: 2.5 },
      female: { beginner: 0.7, intermediate: 1.2, advanced: 1.6, elite: 2.0 },
    },
    'deadlift': {
      male: { beginner: 1.2, intermediate: 1.8, advanced: 2.5, elite: 3.0 },
      female: { beginner: 0.9, intermediate: 1.4, advanced: 2.0, elite: 2.5 },
    },
    'overhead-press': {
      male: { beginner: 0.5, intermediate: 0.8, advanced: 1.0, elite: 1.4 },
      female: { beginner: 0.3, intermediate: 0.5, advanced: 0.7, elite: 1.0 },
    },
  }

  const exerciseMultipliers = multipliers[exercise as keyof typeof multipliers]
  if (!exerciseMultipliers) {
    return { beginner: 0, intermediate: 0, advanced: 0, elite: 0 }
  }

  const genderMultipliers = exerciseMultipliers[gender]
  if (!genderMultipliers) {
    return { 
      beginner: weight * exerciseMultipliers.male.beginner,
      intermediate: weight * exerciseMultipliers.male.intermediate,
      advanced: weight * exerciseMultipliers.male.advanced,
      elite: weight * exerciseMultipliers.male.elite,
    }
  }

  return {
    beginner: Math.round(weight * genderMultipliers.beginner),
    intermediate: Math.round(weight * genderMultipliers.intermediate),
    advanced: Math.round(weight * genderMultipliers.advanced),
    elite: Math.round(weight * genderMultipliers.elite),
  }
}

export function validateWorkoutSet(weight: number, reps: number): boolean {
  return weight > 0 && reps > 0 && reps <= 30
}

export function truncateString(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str
  return str.slice(0, maxLength - 3) + '...'
}

export function classNames(...classes: (string | undefined | null | boolean)[]): string {
  return classes.filter(Boolean).join(' ')
}

export const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

// Storage helpers for consistent data handling
export const storage = {
  set: (key: string, value: any) => {
    if (typeof window === 'undefined') return
    localStorage.setItem(key, JSON.stringify(value))
  },
  get: <T>(key: string, defaultValue: T): T => {
    if (typeof window === 'undefined') return defaultValue
    try {
      const item = localStorage.getItem(key)
      return item ? JSON.parse(item) : defaultValue
    } catch {
      return defaultValue
    }
  },
  remove: (key: string) => {
    if (typeof window === 'undefined') return
    localStorage.removeItem(key)
  },
}