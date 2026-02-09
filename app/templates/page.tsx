"use client";

import { WORKOUT_TEMPLATES } from "@/lib/data/templates";
import { getExerciseById } from "@/lib/data/exercises";
import { ArrowLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import Layout from "@/components/layouts/bottom-nav";

export default function TemplatesPage() {
  const categoryColors: Record<string, string> = {
    push: "bg-red-600", pull: "bg-blue-600", legs: "bg-green-600", full: "bg-purple-600", custom: "bg-gray-600",
  };

  return (
    <Layout>
      <div className="min-h-screen bg-black p-4 pb-20">
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="flex items-center gap-3">
            <Link href="/dashboard" className="text-gray-400 hover:text-white"><ArrowLeft size={20} /></Link>
            <h1 className="text-3xl font-bold text-white">Workout Templates</h1>
          </div>

          <div className="space-y-4">
            {WORKOUT_TEMPLATES.map((template) => (
              <div key={template.id} className="bg-[#111111] border border-gray-800 rounded-xl p-4">
                <div className="flex items-center gap-3 mb-3">
                  <span className={`px-2 py-0.5 rounded text-xs text-white ${categoryColors[template.category] || "bg-gray-600"}`}>
                    {template.category.toUpperCase()}
                  </span>
                  <h3 className="text-white font-semibold">{template.name}</h3>
                </div>
                <p className="text-gray-400 text-sm mb-3">{template.description}</p>
                <div className="space-y-2 mb-4">
                  {template.exercises.map((ex, i) => {
                    const data = getExerciseById(ex.exerciseId);
                    return (
                      <div key={i} className="flex items-center justify-between text-sm">
                        <span className="text-gray-300">{data?.name || ex.exerciseId}</span>
                        <span className="text-gray-500">{ex.sets} × {ex.repRange}</span>
                      </div>
                    );
                  })}
                </div>
                <Link href="/workout/new" className="flex items-center justify-center gap-2 w-full py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors">
                  Start This Workout <ChevronRight size={14} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}