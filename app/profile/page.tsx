"use client";

import { useSession, signOut } from "next-auth/react";
import { useState, useEffect } from "react";
import { User, LogOut, Download, Upload, Trash2, Settings } from "lucide-react";
import { userPreferences, storageMigration, storageCleanup, workoutStorage } from "@/lib/data/storage";
import { calculateTrainingStats } from "@/lib/data/ai-coach";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import Layout from "@/components/layouts/bottom-nav";

export default function ProfilePage() {
  const { data: session } = useSession();
  const [prefs, setPrefs] = useState({ restTimer: 90, weightUnit: "kg", theme: "dark", rpeEnabled: true });
  const [stats, setStats] = useState({ totalWorkouts: 0, totalVolume: 0, currentStreak: 0, longestStreak: 0, avgVolumePerSession: 0, lastWorkoutDate: null as string | null });

  useEffect(() => {
    setPrefs(userPreferences.get());
    setStats(calculateTrainingStats(workoutStorage.getAll()));
  }, []);

  const updatePref = (key: string, value: any) => {
    const updated = { ...prefs, [key]: value };
    setPrefs(updated);
    userPreferences.set(updated);
    toast.success("Preference updated");
  };

  const exportData = () => {
    const backup = storageMigration.backup();
    const blob = new Blob([backup], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `gymtracker-backup-${new Date().toISOString().split("T")[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Data exported!");
  };

  const importData = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".txt";
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const result = storageMigration.restore(ev.target?.result as string);
        if (result) { toast.success("Data imported!"); window.location.reload(); }
        else toast.error("Import failed");
      };
      reader.readAsText(file);
    };
    input.click();
  };

  const clearAllData = () => {
    if (confirm("Are you sure? This will delete all workout data.")) {
      storageCleanup.clearAll();
      toast.success("All data cleared");
      window.location.reload();
    }
  };

  return (
    <Layout>
      <div className="min-h-screen bg-black p-4 pb-20">
        <div className="max-w-2xl mx-auto space-y-6">
          <h1 className="text-3xl font-bold text-white">Profile</h1>

          {/* User Info */}
          <div className="bg-[#111111] border border-gray-800 rounded-xl p-6 flex items-center gap-4">
            {session?.user?.image ? (
              <img src={session.user.image} alt="" className="w-16 h-16 rounded-full" />
            ) : (
              <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center"><User size={24} className="text-gray-400" /></div>
            )}
            <div>
              <p className="text-white font-semibold text-lg">{session?.user?.name || "Athlete"}</p>
              <p className="text-gray-400 text-sm">{session?.user?.email || ""}</p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#111111] border border-gray-800 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-white">{stats.totalWorkouts}</p>
              <p className="text-gray-500 text-xs">Total Workouts</p>
            </div>
            <div className="bg-[#111111] border border-gray-800 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-white">{stats.longestStreak}</p>
              <p className="text-gray-500 text-xs">Longest Streak</p>
            </div>
          </div>

          {/* Settings */}
          <div>
            <h2 className="text-xl font-semibold text-white mb-3 flex items-center gap-2"><Settings size={18} /> Settings</h2>
            <div className="bg-[#111111] border border-gray-800 rounded-xl divide-y divide-gray-800">
              <div className="p-4 flex items-center justify-between">
                <span className="text-white">Rest Timer (seconds)</span>
                <select value={prefs.restTimer} onChange={(e) => updatePref("restTimer", Number(e.target.value))} className="bg-gray-800 text-white rounded-lg px-3 py-1 border border-gray-700 text-sm">
                  <option value={60}>60s</option>
                  <option value={90}>90s</option>
                  <option value={120}>120s</option>
                  <option value={180}>180s</option>
                </select>
              </div>
              <div className="p-4 flex items-center justify-between">
                <span className="text-white">Weight Unit</span>
                <select value={prefs.weightUnit} onChange={(e) => updatePref("weightUnit", e.target.value)} className="bg-gray-800 text-white rounded-lg px-3 py-1 border border-gray-700 text-sm">
                  <option value="kg">kg</option>
                  <option value="lbs">lbs</option>
                </select>
              </div>
              <div className="p-4 flex items-center justify-between">
                <span className="text-white">RPE Tracking</span>
                <button onClick={() => updatePref("rpeEnabled", !prefs.rpeEnabled)} className={`w-12 h-6 rounded-full transition-colors ${prefs.rpeEnabled ? "bg-blue-600" : "bg-gray-700"}`}>
                  <div className={`w-5 h-5 bg-white rounded-full transition-transform ${prefs.rpeEnabled ? "translate-x-6" : "translate-x-0.5"}`} />
                </button>
              </div>
            </div>
          </div>

          {/* Data Management */}
          <div>
            <h2 className="text-xl font-semibold text-white mb-3">Data</h2>
            <div className="space-y-3">
              <Button variant="outline" className="w-full justify-start gap-3" onClick={exportData}><Download size={16} /> Export Data</Button>
              <Button variant="outline" className="w-full justify-start gap-3" onClick={importData}><Upload size={16} /> Import Data</Button>
              <Button variant="destructive" className="w-full justify-start gap-3" onClick={clearAllData}><Trash2 size={16} /> Clear All Data</Button>
            </div>
          </div>

          {/* Sign Out */}
          <Button variant="outline" className="w-full justify-center gap-2" onClick={() => signOut({ callbackUrl: "/login" })}>
            <LogOut size={16} /> Sign Out
          </Button>
        </div>
      </div>
    </Layout>
  );
}