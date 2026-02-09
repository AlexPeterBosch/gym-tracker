"use client";

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";

interface ChartDataPoint {
  date: string;
  value: number;
}

export function ProgressLineChart({ data }: { data: ChartDataPoint[] }) {
  if (data.length === 0) return <p className="text-gray-500 text-center py-8">No data yet. Complete workouts to see progress charts.</p>;
  return (
    <ResponsiveContainer width="100%" height={192}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#333" />
        <XAxis dataKey="date" stroke="#666" tick={{ fontSize: 10 }} />
        <YAxis stroke="#666" tick={{ fontSize: 10 }} />
        <Tooltip contentStyle={{ backgroundColor: "#111", border: "1px solid #333", borderRadius: 8 }} />
        <Line type="monotone" dataKey="value" stroke="#3B82F6" strokeWidth={2} dot={{ r: 3 }} />
      </LineChart>
    </ResponsiveContainer>
  );
}

interface VolumeDataPoint {
  week: string;
  sessions: number;
  volume: number;
}

export function VolumeBarChart({ data }: { data: VolumeDataPoint[] }) {
  if (data.length === 0) return null;
  return (
    <ResponsiveContainer width="100%" height={192}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#333" />
        <XAxis dataKey="week" stroke="#666" tick={{ fontSize: 10 }} />
        <YAxis stroke="#666" tick={{ fontSize: 10 }} />
        <Tooltip contentStyle={{ backgroundColor: "#111", border: "1px solid #333", borderRadius: 8 }} />
        <Bar dataKey="volume" fill="#10B981" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}