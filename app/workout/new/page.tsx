"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Plus, X, Check, Clock, ChevronDown, ChevronUp, Trash2 } from "lucide-react";
import { EXERCISES, getExerciseById } from "@/lib/data/exercises";
import { workoutStorage, personalRecordStorage } from "@/lib/data/storage";
import { Workout, WorkoutExercise, WorkoutSet } from "@/lib/data/types";
import { generateId, formatDuration } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export default function NewWorkoutPage() {
  const router = useRouter();
  const [workoutName, setWorkoutName] = useState("Workout");
  const [exercises, setExercises] = useState<WorkoutExercise[]>([]);
  const [startTime] = useState(Date.now());
  const [elapsed, setElapsed] = useState(0);
  const [showExercisePicker, setShowExercisePicker] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [restTimer, setRestTimer] = useState(0);
  const [restTimerActive, setRestTimerActive] = useState(false);
  const [expandedExercise, setExpandedExercise] = useState<string | null>(null);

  // Elapsed time timer
  useEffect(() => {
    const interval = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [startTime]);

  // Rest timer
  useEffect(() => {
    if (!restTimerActive || restTimer <= 0) {
      if (restTimerActive && restTimer <= 0) {
        setRestTimerActive(false);
        toast.success("Rest timer complete! 💪");
      }
      return;
    }
    const interval = setInterval(() => {
      setRestTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [restTimerActive, restTimer]);

  const addExercise = (exerciseId: string) => {
    const newExercise: WorkoutExercise = {
      id: generateId(),
      exerciseId,
      sets: [
        { id: generateId(), weight: 0, reps: 0, rpe: undefined, completed: false },
      ],
      completed: false,
    };
    setExercises((prev) => [...prev, newExercise]);
    setShowExercisePicker(false);
    setSearchQuery("");
    setExpandedExercise(newExercise.id);
  };

  const removeExercise = (exerciseIdx: number) => {
    setExercises((prev) => prev.filter((_, i) => i !== exerciseIdx));
  };

  const addSet = (exerciseIdx: number) => {
    setExercises((prev) => {
      const updated = [...prev];
      const lastSet = updated[exerciseIdx].sets[updated[exerciseIdx].sets.length - 1];
      updated[exerciseIdx].sets.push({
        id: generateId(),
        weight: lastSet?.weight || 0,
        reps: lastSet?.reps || 0,
        rpe: undefined,
        completed: false,
      });
      return updated;
    });
  };

  const removeSet = (exerciseIdx: number, setIdx: number) => {
    setExercises((prev) => {
      const updated = [...prev];
      if (updated[exerciseIdx].sets.length > 1) {
        updated[exerciseIdx].sets = updated[exerciseIdx].sets.filter((_, i) => i !== setIdx);
      }
      return updated;
    });
  };

  const updateSet = (
    exerciseIdx: number,
    setIdx: number,
    field: keyof WorkoutSet,
    value: number | boolean
  ) => {
    setExercises((prev) => {
      const updated = [...prev];
      (updated[exerciseIdx].sets[setIdx] as any)[field] = value;
      return [...updated];
    });
  };

  const toggleSetComplete = (exerciseIdx: number, setIdx: number) => {
    const set = exercises[exerciseIdx].sets[setIdx];
    updateSet(exerciseIdx, setIdx, "completed", !set.completed);
    if (!set.completed) {
      setRestTimer(90);
      setRestTimerActive(true);
    }
  };

  const finishWorkout = () => {
    if (exercises.length === 0) {
      toast.error("Add at least one exercise");
      return;
    }
    const completedSets = exercises.flatMap((e) => e.sets.filter((s) => s.completed));
    if (completedSets.length === 0) {
      toast.error("Complete at least one set");
      return;
    }

    const workout: Workout = {
      id: generateId(),
      name: workoutName,
      exercises,
      date: new Date().toISOString(),
      duration: elapsed,
      completed: true,
    };

    workoutStorage.addWorkout(workout);

    // Check for personal records
    exercises.forEach((exercise) => {
      exercise.sets
        .filter((s) => s.completed && s.weight > 0)
        .forEach((set) => {
          personalRecordStorage.addRecord({
            exerciseId: exercise.exerciseId,
            weight: set.weight,
            reps: set.reps,
            date: new Date().toISOString(),
            workoutId: workout.id,
          });
        });
    });

    toast.success("Workout saved! 🎉");
    router.push("/history");
  };

  const filteredExercises = EXERCISES.filter(
    (ex) =>
      ex.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ex.muscleGroups.some((mg) => mg.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-black p-4 pb-24">
      <div className="max-w-2xl mx-auto space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <input
              value={workoutName}
              onChange={(e) => setWorkoutName(e.target.value)}
              className="text-2xl font-bold text-white bg-transparent border-none outline-none"
            />
            <p className="text-gray-400 text-sm flex items-center gap-1">
              <Clock size={14} /> {formatDuration(elapsed)}
            </p>
          </div>
          <Button onClick={finishWorkout} className="bg-green-600 hover:bg-green-700">
            <Check size={16} className="mr-1" /> Finish
          </Button>
        </div>

        {/* Rest Timer */}
        {restTimerActive && (
          <div className="bg-blue-900/30 border border-blue-800 rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="text-blue-400 text-sm font-medium">Rest Timer</p>
              <p className="text-3xl font-bold text-white">
                {Math.floor(restTimer / 60)}:{String(restTimer % 60).padStart(2, "0")}
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={() => setRestTimerActive(false)}>
              Skip
            </Button>
          </div>
        )}

        {/* Exercise List */}
        {exercises.map((exercise, exerciseIdx) => {
          const exerciseData = getExerciseById(exercise.exerciseId);
          const isExpanded = expandedExercise === exercise.id;
          return (
            <div key={exercise.id} className="bg-[#111111] border border-gray-800 rounded-xl overflow-hidden">
              <div
                className="flex items-center justify-between p-4 cursor-pointer"
                onClick={() => setExpandedExercise(isExpanded ? null : exercise.id)}
              >
                <div>
                  <h3 className="font-semibold text-white">{exerciseData?.name || "Unknown"}</h3>
                  <p className="text-xs text-gray-500">
                    {exercise.sets.filter((s) => s.completed).length}/{exercise.sets.length} sets
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => { e.stopPropagation(); removeExercise(exerciseIdx); }}
                    className="text-gray-500 hover:text-red-400 p-1"
                  >
                    <Trash2 size={16} />
                  </button>
                  {isExpanded ? <ChevronUp size={18} className="text-gray-400" /> : <ChevronDown size={18} className="text-gray-400" />}
                </div>
              </div>

              {isExpanded && (
                <div className="px-4 pb-4 space-y-2">
                  {/* Set header */}
                  <div className="grid grid-cols-12 gap-2 text-xs text-gray-500 px-1">
                    <div className="col-span-1">Set</div>
                    <div className="col-span-3">Weight (kg)</div>
                    <div className="col-span-3">Reps</div>
                    <div className="col-span-2">RPE</div>
                    <div className="col-span-2"></div>
                    <div className="col-span-1"></div>
                  </div>

                  {exercise.sets.map((set, setIdx) => (
                    <div key={set.id} className={`grid grid-cols-12 gap-2 items-center ${set.completed ? "opacity-60" : ""}`}>
                      <div className="col-span-1 text-gray-400 text-sm text-center">{setIdx + 1}</div>
                      <div className="col-span-3">
                        <Input
                          type="number"
                          value={set.weight || ""}
                          onChange={(e) => updateSet(exerciseIdx, setIdx, "weight", Number(e.target.value))}
                          placeholder="0"
                          className="h-8 text-center text-sm"
                        />
                      </div>
                      <div className="col-span-3">
                        <Input
                          type="number"
                          value={set.reps || ""}
                          onChange={(e) => updateSet(exerciseIdx, setIdx, "reps", Number(e.target.value))}
                          placeholder="0"
                          className="h-8 text-center text-sm"
                        />
                      </div>
                      <div className="col-span-2">
                        <Input
                          type="number"
                          value={set.rpe || ""}
                          onChange={(e) => updateSet(exerciseIdx, setIdx, "rpe", Number(e.target.value))}
                          placeholder="-"
                          className="h-8 text-center text-sm"
                          min={1}
                          max={10}
                        />
                      </div>
                      <div className="col-span-2">
                        <button
                          onClick={() => toggleSetComplete(exerciseIdx, setIdx)}
                          className={`w-full h-8 rounded-lg text-xs font-medium transition-colors ${
                            set.completed
                              ? "bg-green-600 text-white"
                              : "bg-gray-800 text-gray-400 hover:bg-gray-700"
                          }`}
                        >
                          {set.completed ? "✓" : "Done"}
                        </button>
                      </div>
                      <div className="col-span-1">
                        <button
                          onClick={() => removeSet(exerciseIdx, setIdx)}
                          className="text-gray-600 hover:text-red-400 p-1"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    </div>
                  ))}

                  <button
                    onClick={() => addSet(exerciseIdx)}
                    className="w-full py-2 text-sm text-blue-400 hover:bg-gray-800 rounded-lg transition-colors"
                  >
                    + Add Set
                  </button>
                </div>
              )}
            </div>
          );
        })}

        {/* Add Exercise Button */}
        <button
          onClick={() => setShowExercisePicker(true)}
          className="w-full py-4 border-2 border-dashed border-gray-700 rounded-xl text-gray-400 hover:text-white hover:border-gray-500 transition-colors flex items-center justify-center gap-2"
        >
          <Plus size={20} /> Add Exercise
        </button>

        {/* Exercise Picker Modal */}
        {showExercisePicker && (
          <div className="fixed inset-0 bg-black/80 z-50 flex items-end sm:items-center justify-center">
            <div className="bg-[#111111] w-full max-w-md max-h-[80vh] rounded-t-2xl sm:rounded-2xl overflow-hidden">
              <div className="p-4 border-b border-gray-800">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-lg font-bold text-white">Add Exercise</h2>
                  <button onClick={() => setShowExercisePicker(false)} className="text-gray-400 hover:text-white">
                    <X size={20} />
                  </button>
                </div>
                <Input
                  placeholder="Search exercises or muscle groups..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoFocus
                />
              </div>
              <div className="overflow-y-auto max-h-[60vh] p-2">
                {filteredExercises.map((ex) => (
                  <button
                    key={ex.id}
                    onClick={() => addExercise(ex.id)}
                    className="w-full text-left p-3 hover:bg-gray-800 rounded-lg transition-colors"
                  >
                    <p className="text-white font-medium">{ex.name}</p>
                    <div className="flex gap-1 mt-1 flex-wrap">
                      {ex.muscleGroups.map((mg) => (
                        <span key={mg} className="text-xs bg-gray-800 text-gray-400 px-2 py-0.5 rounded-full">
                          {mg}
                        </span>
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}