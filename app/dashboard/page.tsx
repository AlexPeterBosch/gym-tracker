"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { workoutStorage } from "@/lib/data/storage";
import { calculateTrainingStats, generateAIInsights } from "@/lib/data/ai-coach";
import { Workout } from "@/lib/data/types";
import Link from "next/link";
import { ChevronRight, Plus, TrendingUp, Calendar, Award, Flame, Dumbbell } from "lucide-react";
import { formatDate, getTimeSince, formatDuration } from "@/lib/utils";

export default function DashboardPage() {
  const { data: session } = useSession();
  const [recentWorkouts, setRecentWorkouts] = useState<Workout[]>([]);
  const [stats, setStats] = useState({
    totalWorkouts: 0,
    totalVolume: 0,
    currentStreak: 0,
    longestStreak: 0,
    avgVolumePerSession: 0,
    lastWorkoutDate: null as string | null,
  });
  const [insights, setInsights] = useState<Array<{
    type: 'improvement' | 'warning' | 'recommendation';
    title: string;
    message: string;
  }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, [session]);

  const loadDashboardData = async () => {
    try {
      const allWorkouts = workoutStorage.getAll();
      const recent = workoutStorage.getRecent(5);
      const trainingStats = calculateTrainingStats(allWorkouts);
      const aiInsights = generateAIInsights(allWorkouts, recent);
      
      setRecentWorkouts(recent);
      setStats(trainingStats);
      setInsights(aiInsights.slice(0, 3)); // Show top 3 insights
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-white">
            Welcome back{session?.user?.name ? `, ${session.user.name.split(' ')[0]}` : ''}!
          </h1>
          <p className="text-gray-400">
            {stats.lastWorkoutDate
              ? `Last workout was ${getTimeSince(stats.lastWorkoutDate)}`
              : 'Time to start your fitness journey!'}
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-[#111111] border border-gray-800 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Total Workouts</span>
              <TrendingUp size={16} className="text-blue-400" />
            </div>
            <p className="text-2xl font-bold text-white">{stats.totalWorkouts}</p>
          </div>

          <div className="bg-[#111111] border border-gray-800 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Current Streak</span>
              <Flame size={16} className="text-orange-400" />
            </div>
            <p className="text-2xl font-bold text-white">{stats.currentStreak} 🔥</p>
          </div>

          <div className="bg-[#111111] border border-gray-800 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Last Workout</span>
              <Calendar size={16} className="text-green-400" />
            </div>
            <p className="text-lg font-bold text-white">
              {stats.lastWorkoutDate
                ? getTimeSince(stats.lastWorkoutDate)
                : 'Never'}
            </p>
          </div>

          <div className="bg-[#111111] border border-gray-800 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Avg Volume</span>
              <Award size={16} className="text-purple-400" />
            </div>
            <p className="text-lg font-bold text-white">{stats.avgVolumePerSession}kg</p>
          </div>
        </div>

        {/* AI Insights */}
        {insights.length > 0 && (
          <div>
            <h2 className="text-xl font-semibold text-white mb-4">AI Coach Insights</h2>
            <div className="space-y-3">
              {insights.map((insight, index) => (
                <div
                  key={index}
                  className={`
                    p-4 rounded-xl border
                    ${
                      insight.type === 'improvement'
                        ? 'bg-green-900/10 border-green-800'
                        : insight.type === 'warning'
                        ? 'bg-orange-900/10 border-orange-800'
                        : 'bg-blue-900/10 border-blue-800'
                    }
                  `}
                >
                  <h3 className="font-semibold text-white mb-1">{insight.title}</h3>
                  <p className="text-gray-300 text-sm">{insight.message}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent Workouts */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-white">Recent Workouts</h2>
            <Link
              href="/workout/new"
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus size={16} />
              New Workout
            </Link>
          </div>

          {recentWorkouts.length === 0 ? (
            <div className="bg-[#111111] border border-gray-800 rounded-xl p-8 text-center">
              <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <Dumbbell size={24} className="text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">No workouts yet</h3>
              <p className="text-gray-400 mb-4">Start your fitness journey with your first workout!</p>
              <Link
                href="/workout/new"
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus size={16} />
                Start Workout
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentWorkouts.map((workout) => (
                <Link
                  key={workout.id}
                  href={`/workout/${workout.id}`}
                  className="block bg-[#111111] border border-gray-800 rounded-xl p-4 hover:border-gray-700 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-white">{workout.name}</h3>
                      <div className="flex gap-4 text-sm text-gray-400 mt-1">
                        <span>{formatDate(workout.date)}</span>
                        <span>{workout.exercises.length} exercises</span>
                        <span>{formatDuration(workout.duration)}</span>
                      </div>
                    </div>
                    <ChevronRight size={20} className="text-gray-400" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="text-xl font-semibold text-white mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Link
              href="/exercises"
              className="bg-[#111111] border border-gray-800 rounded-xl p-4 hover:border-gray-700 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-white">Exercise Library</h3>
                  <p className="text-sm text-gray-400">Browse exercises by muscle group</p>
                </div>
                <ChevronRight size={20} className="text-gray-400" />
              </div>
            </Link>

            <Link
              href="/templates"
              className="bg-[#111111] border border-gray-800 rounded-xl p-4 hover:border-gray-700 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-white">Workout Templates</h3>
                  <p className="text-sm text-gray-400">Pre-made workouts for any goal</p>
                </div>
                <ChevronRight size={20} className="text-gray-400" />
              </div>
            </Link>

            <Link
              href="/coach"
              className="bg-[#111111] border border-gray-800 rounded-xl p-4 hover:border-gray-700 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-white">AI Coach</h3>
                  <p className="text-sm text-gray-400">Get personalized insights</p>
                </div>
                <ChevronRight size={20} className="text-gray-400" />
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}