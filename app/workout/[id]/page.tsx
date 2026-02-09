"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Clock, Dumbbell } from "lucide-react";
import { workoutStorage } from "@/lib/data/storage";
import { getExerciseById } from "@/lib/data/exercises";
import { Workout } from "@/lib/data/types";
import { formatDate, formatDuration } from "@/lib/utils";
import Link from "next/link";

export default function WorkoutDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [workout, setWorkout] = useState<Workout | null>(null);

  useEffect(() => {
    const w = workoutStorage.getById(params.id as string);
    if (w) setWorkout(w);
    else router.push("/history");
  }, [params.id, router]);

  if (!workout) return <div className="min-h-screen bg-black flex items-center justify-center"><div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin" /></div>;

  const totalVolume = workout.exercises.reduce((t, ex) => t + ex.sets.reduce((s, set) => set.completed ? s + set.weight * set.reps : s, 0), 0);
  const totalSets = workout.exercises.reduce((t, ex) => t + ex.sets.filter(s => s.completed).length, 0);

  return (
    <div className="min-h-screen bg-black p-4 pb-20">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <Link href="/history" className="text-gray-400 hover:text-white"><ArrowLeft size={20} /></Link>
          <div>
            <h1 className="text-2xl font-bold text-white">{workout.name}</h1>
            <p className="text-gray-400 text-sm">{formatDate(workout.date)}</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="bg-[#111111] border border-gray-800 rounded-xl p-3 text-center">
            <Clock size={16} className="text-blue-400 mx-auto mb-1" />
            <p className="text-white font-bold">{formatDuration(workout.duration)}</p>
            <p className="text-gray-500 text-xs">Duration</p>
          </div>
          <div className="bg-[#111111] border border-gray-800 rounded-xl p-3 text-center">
            <Dumbbell size={16} className="text-green-400 mx-auto mb-1" />
            <p className="text-white font-bold">{totalSets}</p>
            <p className="text-gray-500 text-xs">Sets</p>
          </div>
          <div className="bg-[#111111] border border-gray-800 rounded-xl p-3 text-center">
            <p className="text-orange-400 text-sm mb-1">📊</p>
            <p className="text-white font-bold">{Math.round(totalVolume)}kg</p>
            <p className="text-gray-500 text-xs">Volume</p>
          </div>
        </div>

        {workout.exercises.map((exercise) => {
          const data = getExerciseById(exercise.exerciseId);
          return (
            <div key={exercise.id} className="bg-[#111111] border border-gray-800 rounded-xl p-4">
              <h3 className="font-semibold text-white mb-3">{data?.name || "Unknown"}</h3>
              <div className="space-y-2">
                <div className="grid grid-cols-4 text-xs text-gray-500 px-1">
                  <span>Set</span><span>Weight</span><span>Reps</span><span>RPE</span>
                </div>
                {exercise.sets.filter(s => s.completed).map((set, i) => (
                  <div key={set.id} className="grid grid-cols-4 text-sm text-white px-1">
                    <span className="text-gray-400">{i + 1}</span>
                    <span>{set.weight}kg</span>
                    <span>{set.reps}</span>
                    <span className="text-gray-400">{set.rpe ? `@${set.rpe}` : "-"}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}