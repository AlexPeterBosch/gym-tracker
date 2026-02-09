"use client";

import { useState } from "react";
import { EXERCISES, getUniqueMuscleGroups } from "@/lib/data/exercises";
import { Search, ArrowLeft } from "lucide-react";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import Layout from "@/components/layouts/bottom-nav";

export default function ExercisesPage() {
  const [search, setSearch] = useState("");
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const muscleGroups = getUniqueMuscleGroups();

  const filtered = EXERCISES.filter((ex) => {
    const matchesSearch = !search || ex.name.toLowerCase().includes(search.toLowerCase()) || ex.muscleGroups.some(mg => mg.toLowerCase().includes(search.toLowerCase()));
    const matchesGroup = !selectedGroup || ex.muscleGroups.includes(selectedGroup);
    return matchesSearch && matchesGroup;
  });

  return (
    <Layout>
      <div className="min-h-screen bg-black p-4 pb-20">
        <div className="max-w-2xl mx-auto space-y-4">
          <div className="flex items-center gap-3">
            <Link href="/dashboard" className="text-gray-400 hover:text-white"><ArrowLeft size={20} /></Link>
            <h1 className="text-3xl font-bold text-white">Exercise Library</h1>
          </div>

          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <Input placeholder="Search exercises..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            <button onClick={() => setSelectedGroup(null)} className={`px-3 py-1 rounded-full text-xs whitespace-nowrap ${!selectedGroup ? "bg-blue-600 text-white" : "bg-gray-800 text-gray-400"}`}>All</button>
            {muscleGroups.map(mg => (
              <button key={mg} onClick={() => setSelectedGroup(mg === selectedGroup ? null : mg)} className={`px-3 py-1 rounded-full text-xs whitespace-nowrap ${selectedGroup === mg ? "bg-blue-600 text-white" : "bg-gray-800 text-gray-400"}`}>{mg}</button>
            ))}
          </div>

          <div className="space-y-3">
            {filtered.map((ex) => (
              <div key={ex.id} className="bg-[#111111] border border-gray-800 rounded-xl p-4">
                <h3 className="font-semibold text-white">{ex.name}</h3>
                <p className="text-gray-500 text-xs mt-1">{ex.equipment}</p>
                <div className="flex gap-1 mt-2 flex-wrap">
                  {ex.muscleGroups.map(mg => (
                    <span key={mg} className="text-xs bg-gray-800 text-gray-400 px-2 py-0.5 rounded-full">{mg}</span>
                  ))}
                </div>
                {ex.instructions.length > 0 && (
                  <details className="mt-3">
                    <summary className="text-blue-400 text-sm cursor-pointer">Instructions</summary>
                    <ol className="text-gray-400 text-sm mt-2 space-y-1 list-decimal pl-4">
                      {ex.instructions.map((step, i) => <li key={i}>{step}</li>)}
                    </ol>
                  </details>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}