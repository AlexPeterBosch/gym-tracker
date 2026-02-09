"use client";

import { useState, useEffect } from "react";
import { workoutStorage } from "@/lib/data/storage";
import { Workout } from "@/lib/data/types";
import { formatDate, formatDuration } from "@/lib/utils";
import { Calendar, ChevronRight, Dumbbell } from "lucide-react";
import Link from "next/link";
import Layout from "@/components/layouts/bottom-nav";

export default function HistoryPage() {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setWorkouts(workoutStorage.getRecent(50));
    setLoading(false);
  }, []);

  if (loading) {
    return <Layout><div className="min-h-screen bg-black flex items-center justify-center"><div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin" /></div></Layout>;
  }

  return (
    <Layout>
      <div className="min-h-screen bg-black p-4">
        <div className="max-w-2xl mx-auto space-y-6">
          <h1 className="text-3xl font-bold text-white">Workout History</h1>

          {workouts.length === 0 ? (
            <div className="bg-[#111111] border border-gray-800 rounded-xl p-8 text-center">
              <Calendar size={48} className="text-gray-600 mx-auto mb-4" />
              <h2 className="text-lg font-semibold text-white mb-2">No workouts yet</h2>
              <p className="text-gray-400 mb-4">Complete your first workout to see it here</p>
              <Link href="/workout/new" className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                Start Workout
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {workouts.map((workout) => {
                const totalVolume = workout.exercises.reduce((t, ex) => t + ex.sets.reduce((s, set) => set.completed ? s + set.weight * set.reps : s, 0), 0);
                return (
                  <Link key={workout.id} href={`/workout/${workout.id}`} className="block bg-[#111111] border border-gray-800 rounded-xl p-4 hover:border-gray-700 transition-colors">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-white">{workout.name}</h3>
                        <div className="flex gap-3 text-sm text-gray-400 mt-1">
                          <span>{formatDate(workout.date)}</span>
                          <span>{workout.exercises.length} exercises</span>
                          <span>{formatDuration(workout.duration)}</span>
                        </div>
                        {totalVolume > 0 && <p className="text-xs text-gray-500 mt-1">Total volume: {Math.round(totalVolume)}kg</p>}
                      </div>
                      <ChevronRight size={20} className="text-gray-500" />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}