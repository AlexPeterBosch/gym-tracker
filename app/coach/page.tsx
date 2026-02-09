"use client";

import { useState, useEffect, useMemo } from "react";
import { workoutStorage, personalRecordStorage } from "@/lib/data/storage";
import { generateAIInsights, getExercise1RMHistory, getExerciseVolumeHistory, getWeeklyTrainingFrequency, calculateTrainingStats } from "@/lib/data/ai-coach";
import { getExerciseById, EXERCISES } from "@/lib/data/exercises";
import { Workout } from "@/lib/data/types";
import { Brain, TrendingUp, AlertTriangle, Lightbulb, Award } from "lucide-react";
import Layout from "@/components/layouts/bottom-nav";
import dynamic from "next/dynamic";

const ProgressLineChart = dynamic(() => import("@/components/charts/progress-chart").then(m => m.ProgressLineChart), { ssr: false });
const VolumeBarChart = dynamic(() => import("@/components/charts/progress-chart").then(m => m.VolumeBarChart), { ssr: false });

export default function CoachPage() {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [selectedExercise, setSelectedExercise] = useState("bench-press");
  const [chartType, setChartType] = useState<"1rm" | "volume">("1rm");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setWorkouts(workoutStorage.getAll());
    setLoading(false);
  }, []);

  const insights = useMemo(() => generateAIInsights(workouts, workouts.slice(-10)), [workouts]);
  const stats = useMemo(() => calculateTrainingStats(workouts), [workouts]);
  const weeklyFreq = useMemo(() => getWeeklyTrainingFrequency(workouts), [workouts]);

  const chartData = useMemo(() => {
    if (chartType === "1rm") {
      return getExercise1RMHistory(selectedExercise, workouts).map(d => ({
        date: new Date(d.date).toLocaleDateString("en", { month: "short", day: "numeric" }),
        value: d.estimated1RM,
      }));
    }
    return getExerciseVolumeHistory(selectedExercise, workouts).map(d => ({
      date: new Date(d.date).toLocaleDateString("en", { month: "short", day: "numeric" }),
      value: d.volume,
    }));
  }, [workouts, selectedExercise, chartType]);

  const volumeData = useMemo(() => weeklyFreq.map(w => ({
    week: new Date(w.week).toLocaleDateString("en", { month: "short", day: "numeric" }),
    sessions: w.sessions,
    volume: Math.round(w.volume / 1000),
  })), [weeklyFreq]);

  const records = useMemo(() => {
    const prs = personalRecordStorage.getAll();
    const exerciseMap = new Map<string, { weight: number; reps: number; date: string }>();
    prs.forEach(pr => {
      const existing = exerciseMap.get(pr.exerciseId);
      if (!existing || pr.weight > existing.weight) {
        exerciseMap.set(pr.exerciseId, { weight: pr.weight, reps: pr.reps, date: pr.date });
      }
    });
    return Array.from(exerciseMap.entries()).map(([id, data]) => ({
      exercise: getExerciseById(id)?.name || id,
      ...data,
    }));
  }, []);

  const insightIcon = (type: string) => {
    switch (type) {
      case "improvement": return <TrendingUp size={16} className="text-green-400" />;
      case "warning": return <AlertTriangle size={16} className="text-orange-400" />;
      default: return <Lightbulb size={16} className="text-blue-400" />;
    }
  };

  if (loading) return <Layout><div className="min-h-screen bg-black flex items-center justify-center"><div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin" /></div></Layout>;

  return (
    <Layout>
      <div className="min-h-screen bg-black p-4 pb-20">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="flex items-center gap-3">
            <Brain size={28} className="text-purple-400" />
            <h1 className="text-3xl font-bold text-white">AI Coach</h1>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#111111] border border-gray-800 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-white">{stats.totalWorkouts}</p>
              <p className="text-gray-500 text-xs">Workouts</p>
            </div>
            <div className="bg-[#111111] border border-gray-800 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-white">{Math.round(stats.totalVolume / 1000)}k</p>
              <p className="text-gray-500 text-xs">Total Volume (kg)</p>
            </div>
          </div>

          {/* AI Insights */}
          <div>
            <h2 className="text-xl font-semibold text-white mb-3">Insights</h2>
            <div className="space-y-3">
              {insights.map((insight, i) => (
                <div key={i} className={`p-4 rounded-xl border ${
                  insight.type === "improvement" ? "bg-green-900/10 border-green-800" :
                  insight.type === "warning" ? "bg-orange-900/10 border-orange-800" :
                  "bg-blue-900/10 border-blue-800"
                }`}>
                  <div className="flex items-start gap-3">
                    {insightIcon(insight.type)}
                    <div>
                      <h3 className="font-semibold text-white text-sm">{insight.title}</h3>
                      <p className="text-gray-300 text-sm mt-1">{insight.message}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Progress Charts */}
          <div>
            <h2 className="text-xl font-semibold text-white mb-3">Progress</h2>
            <div className="bg-[#111111] border border-gray-800 rounded-xl p-4">
              <div className="flex gap-2 mb-3 flex-wrap">
                <select
                  value={selectedExercise}
                  onChange={(e) => setSelectedExercise(e.target.value)}
                  className="bg-gray-800 text-white text-sm rounded-lg px-3 py-1.5 border border-gray-700"
                >
                  {EXERCISES.map((ex) => <option key={ex.id} value={ex.id}>{ex.name}</option>)}
                </select>
                <div className="flex rounded-lg overflow-hidden border border-gray-700">
                  <button onClick={() => setChartType("1rm")} className={`px-3 py-1.5 text-xs ${chartType === "1rm" ? "bg-blue-600 text-white" : "bg-gray-800 text-gray-400"}`}>1RM</button>
                  <button onClick={() => setChartType("volume")} className={`px-3 py-1.5 text-xs ${chartType === "volume" ? "bg-blue-600 text-white" : "bg-gray-800 text-gray-400"}`}>Volume</button>
                </div>
              </div>
              <ProgressLineChart data={chartData} />
            </div>
          </div>

          {/* Weekly Volume Chart */}
          {volumeData.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold text-white mb-3">Weekly Volume</h2>
              <div className="bg-[#111111] border border-gray-800 rounded-xl p-4">
                <VolumeBarChart data={volumeData} />
              </div>
            </div>
          )}

          {/* Personal Records */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Award size={20} className="text-yellow-400" />
              <h2 className="text-xl font-semibold text-white">Personal Records</h2>
            </div>
            {records.length === 0 ? (
              <div className="bg-[#111111] border border-gray-800 rounded-xl p-6 text-center">
                <p className="text-gray-400">Complete workouts to track your personal records</p>
              </div>
            ) : (
              <div className="space-y-2">
                {records.map((pr, i) => (
                  <div key={i} className="bg-[#111111] border border-gray-800 rounded-xl p-3 flex items-center justify-between">
                    <div>
                      <p className="text-white font-medium text-sm">{pr.exercise}</p>
                      <p className="text-gray-500 text-xs">{new Date(pr.date).toLocaleDateString()}</p>
                    </div>
                    <p className="text-yellow-400 font-bold">{pr.weight}kg × {pr.reps}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}