"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { nutritionStorage, nutritionGoals, defaultGoals, Meal } from "@/lib/data/nutrition-storage";
import { UtensilsCrossed, Plus, Camera, Trash2, Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Layout from "@/components/layouts/bottom-nav";

function CalorieRing({ consumed, goal }: { consumed: number; goal: number }) {
  const pct = Math.min(consumed / goal, 1);
  const radius = 70;
  const stroke = 10;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - pct * circumference;
  const over = consumed > goal;

  return (
    <div className="relative flex items-center justify-center">
      <svg width="180" height="180" className="-rotate-90">
        <circle
          cx="90" cy="90" r={radius}
          fill="none"
          stroke="#1f1f1f"
          strokeWidth={stroke}
        />
        <circle
          cx="90" cy="90" r={radius}
          fill="none"
          stroke={over ? "#ef4444" : "#f97316"}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-700"
        />
      </svg>
      <div className="absolute text-center">
        <p className="text-3xl font-bold text-white">{consumed}</p>
        <p className="text-xs text-gray-400">/ {goal} cal</p>
        <p className="text-xs text-gray-500 mt-0.5">{goal - consumed > 0 ? `${goal - consumed} left` : "Goal reached!"}</p>
      </div>
    </div>
  );
}

function MacroBar({ label, current, goal, color }: { label: string; current: number; goal: number; color: string }) {
  const pct = Math.min((current / goal) * 100, 100);
  return (
    <div className="flex-1">
      <div className="flex justify-between text-xs mb-1">
        <span className="text-gray-400">{label}</span>
        <span className="text-white font-medium">{current}g <span className="text-gray-500">/ {goal}g</span></span>
      </div>
      <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all duration-500 ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function CaloriesPage() {
  const [day, setDay] = useState(() => nutritionStorage.getDay());
  const [goals, setGoals] = useState(() => nutritionGoals.get());
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [calories, setCalories] = useState("");
  const [protein, setProtein] = useState("");
  const [carbs, setCarbs] = useState("");
  const [fat, setFat] = useState("");
  const [photo, setPhoto] = useState<string | undefined>();
  const fileRef = useRef<HTMLInputElement>(null);

  const totals = useMemo(() => ({
    calories: day.meals.reduce((s, m) => s + m.calories, 0),
    protein: day.meals.reduce((s, m) => s + m.protein, 0),
    carbs: day.meals.reduce((s, m) => s + m.carbs, 0),
    fat: day.meals.reduce((s, m) => s + m.fat, 0),
  }), [day.meals]);

  function refresh() {
    setDay(nutritionStorage.getDay());
    setGoals(nutritionGoals.get());
  }

  function handlePhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setPhoto(reader.result as string);
    reader.readAsDataURL(file);
  }

  function addMeal() {
    if (!name || !calories) return;
    nutritionStorage.addMeal({
      name,
      calories: Number(calories),
      protein: Number(protein) || 0,
      carbs: Number(carbs) || 0,
      fat: Number(fat) || 0,
      photo,
    });
    setName(""); setCalories(""); setProtein(""); setCarbs(""); setFat(""); setPhoto(undefined);
    setShowForm(false);
    refresh();
  }

  function removeMeal(id: string) {
    nutritionStorage.removeMeal(id);
    refresh();
  }

  return (
    <Layout>
      <div className="min-h-screen bg-black p-4 pb-20">
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex items-center gap-3">
            <Flame size={28} className="text-orange-400" />
            <h1 className="text-3xl font-bold text-white">Calories</h1>
          </div>

          {/* Calorie Ring */}
          <div className="bg-[#111111] border border-gray-800 rounded-xl p-6 flex flex-col items-center">
            <CalorieRing consumed={totals.calories} goal={goals.calorieGoal} />
          </div>

          {/* Macro Bars */}
          <div className="bg-[#111111] border border-gray-800 rounded-xl p-4 space-y-3">
            <MacroBar label="Protein" current={totals.protein} goal={goals.proteinGoal} color="bg-blue-500" />
            <MacroBar label="Carbs" current={totals.carbs} goal={goals.carbsGoal} color="bg-orange-500" />
            <MacroBar label="Fat" current={totals.fat} goal={goals.fatGoal} color="bg-purple-500" />
          </div>

          {/* Add Meal */}
          {!showForm ? (
            <Button
              onClick={() => setShowForm(true)}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold"
            >
              <Plus size={18} className="mr-2" /> Add Meal
            </Button>
          ) : (
            <div className="bg-[#111111] border border-gray-800 rounded-xl p-4 space-y-3">
              <h2 className="text-white font-semibold text-sm">Log Meal</h2>
              <Input
                placeholder="Meal name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-gray-900 border-gray-700 text-white"
              />
              <div className="grid grid-cols-2 gap-3">
                <Input
                  type="number"
                  placeholder="Calories"
                  value={calories}
                  onChange={(e) => setCalories(e.target.value)}
                  className="bg-gray-900 border-gray-700 text-white"
                />
                <Input
                  type="number"
                  placeholder="Protein (g)"
                  value={protein}
                  onChange={(e) => setProtein(e.target.value)}
                  className="bg-gray-900 border-gray-700 text-white"
                />
                <Input
                  type="number"
                  placeholder="Carbs (g)"
                  value={carbs}
                  onChange={(e) => setCarbs(e.target.value)}
                  className="bg-gray-900 border-gray-700 text-white"
                />
                <Input
                  type="number"
                  placeholder="Fat (g)"
                  value={fat}
                  onChange={(e) => setFat(e.target.value)}
                  className="bg-gray-900 border-gray-700 text-white"
                />
              </div>

              {/* Photo */}
              <div>
                <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handlePhoto} />
                <Button
                  variant="outline"
                  onClick={() => fileRef.current?.click()}
                  className="border-gray-700 text-gray-300 hover:text-white"
                >
                  <Camera size={16} className="mr-2" /> {photo ? "Photo added" : "Add photo"}
                </Button>
                {photo && (
                  <img src={photo} alt="Meal" className="mt-2 rounded-lg h-24 w-24 object-cover border border-gray-700" />
                )}
              </div>

              <div className="flex gap-2">
                <Button onClick={addMeal} className="flex-1 bg-orange-500 hover:bg-orange-600 text-white">Save Meal</Button>
                <Button variant="ghost" onClick={() => { setShowForm(false); setPhoto(undefined); }} className="text-gray-400">Cancel</Button>
              </div>
            </div>
          )}

          {/* Meal History */}
          <div>
            <h2 className="text-xl font-semibold text-white mb-3">Today&apos;s Meals</h2>
            {day.meals.length === 0 ? (
              <div className="bg-[#111111] border border-gray-800 rounded-xl p-6 text-center">
                <UtensilsCrossed size={32} className="mx-auto text-gray-600 mb-2" />
                <p className="text-gray-400">No meals logged yet today</p>
              </div>
            ) : (
              <div className="space-y-2">
                {day.meals.map((meal) => (
                  <div key={meal.id} className="bg-[#111111] border border-gray-800 rounded-xl p-3 flex items-center gap-3">
                    {meal.photo && (
                      <img src={meal.photo} alt={meal.name} className="w-12 h-12 rounded-lg object-cover flex-shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-medium text-sm truncate">{meal.name}</p>
                      <p className="text-gray-500 text-xs">
                        P: {meal.protein}g &middot; C: {meal.carbs}g &middot; F: {meal.fat}g
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-orange-400 font-bold text-sm">{meal.calories} cal</p>
                      <p className="text-gray-600 text-xs">
                        {new Date(meal.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </p>
                    </div>
                    <button onClick={() => removeMeal(meal.id)} className="text-gray-600 hover:text-red-400 p-1">
                      <Trash2 size={14} />
                    </button>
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
