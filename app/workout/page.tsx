"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Search, Clock } from "lucide-react";
import { WORKOUT_TEMPLATES } from "@/lib/data/templates";
import Layout from "@/components/layouts/bottom-nav";

const WorkoutPage = () => {
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);

  return (
    <Layout>
      <div className="min-h-screen bg-black p-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold text-white">Workout</h1>
            <Link
              href="/workout/new"
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus size={16} />
              New Workout
            </Link>
          </div>

          {/* Quick Start Options */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-white mb-4">Quick Start</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Link
                href="/workout/new"
                className="bg-[#111111] border border-gray-800 rounded-xl p-6 hover:border-gray-700 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
                    <Plus size={24} className="text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white">Start Custom Workout</h3>
                    <p className="text-sm text-gray-400">Build workout from scratch</p>
                  </div>
                </div>
              </Link>

              <Link
                href="/exercises"
                className="bg-[#111111] border border-gray-800 rounded-xl p-6 hover:border-gray-700 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center">
                    <Search size={24} className="text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white">Browse Exercises</h3>
                    <p className="text-sm text-gray-400">Search exercise library</p>
                  </div>
                </div>
              </Link>
            </div>
          </div>

          {/* Workout Templates */}
          <div>
            <h2 className="text-xl font-semibold text-white mb-4">Workout Templates</h2>
            <div className="grid grid-cols-1 gap-4">
              {WORKOUT_TEMPLATES.map((template) => (
                <Link
                  key={template.id}
                  href={`/workout?template=${template.id}`}
                  className="bg-[#111111] border border-gray-800 rounded-xl p-4 hover:border-gray-700 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-white">{template.name}</h3>
                      <p className="text-sm text-gray-400">{template.description}</p>
                      <div className="flex gap-4 text-xs text-gray-500 mt-2">
                        <span>{template.exercises.length} exercises</span>
                        <span>{getEstimatedDuration(template.exercises.length)} min</span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

function getEstimatedDuration(exerciseCount: number): number {
  return Math.max(30, exerciseCount * 8);
}

export default WorkoutPage;