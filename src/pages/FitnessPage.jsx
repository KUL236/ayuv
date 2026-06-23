import { useState, useEffect, useCallback } from "react";
import { Plus, Dumbbell, Timer, Flame, Zap, Trash2, X } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useAuth } from "../hooks/useAuth";
import MetricCard from "../components/MetricCard";
import SectionHeader from "../components/SectionHeader";
import IntensityBadge from "../components/IntensityBadge";
import CustomTooltip from "../components/CustomTooltip";
import { getWorkouts, addWorkout, deleteWorkout } from "../lib/api/workoutsApi";

const INTENSITY_OPTIONS = ["Low", "Medium", "High", "Very High"];

const emptyForm = { name: "", exercises: "", durationMinutes: "", calories: "", intensity: "Medium" };

export default function FitnessPage() {
  const { user, profile } = useAuth();
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      setWorkouts(await getWorkouts(user.id, 50));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { queueMicrotask(() => load()); }, [load]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await addWorkout(user.id, {
        name: form.name,
        exercises: Number(form.exercises) || 0,
        durationMinutes: Number(form.durationMinutes) || 0,
        calories: Number(form.calories) || 0,
        intensity: form.intensity,
        goalTag: profile?.goal_type || "maintain",
      });
      setForm(emptyForm);
      setModalOpen(false);
      load();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    await deleteWorkout(id);
    load();
  };

  const totalDuration = workouts.reduce((s, w) => s + (w.duration_minutes || 0), 0);
  const totalCalories = workouts.reduce((s, w) => s + (w.calories || 0), 0);
  const weeklyCount = workouts.filter((w) => {
    const d = new Date(w.logged_at);
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return d >= weekAgo;
  }).length;

  const chartData = [...workouts]
    .slice(0, 7)
    .reverse()
    .map((w) => ({ day: new Date(w.logged_at).toLocaleDateString(undefined, { month: "short", day: "numeric" }), duration: w.duration_minutes }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Fitness</h1>
          <p className="text-sm text-slate-400 mt-0.5">Your real workout history — log and track</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center justify-center gap-2 bg-sky-500 text-white text-sm font-medium px-4 py-2 rounded-xl hover:bg-sky-600 transition-colors"
        >
          <Plus size={14} /> New Workout
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="This Week" value={weeklyCount} unit="sessions" icon={Dumbbell} color="brand" />
        <MetricCard label="Total Duration" value={totalDuration} unit="min" icon={Timer} color="accent" />
        <MetricCard label="Total Calories" value={totalCalories.toLocaleString()} unit="kcal" icon={Flame} color="amber" />
        <MetricCard label="Logged Workouts" value={workouts.length} icon={Zap} color="coral" />
      </div>

      <div className="space-y-3">
        {!loading && workouts.length === 0 && (
          <div className="bg-white rounded-2xl p-10 border border-slate-100 text-center">
            <Dumbbell size={28} className="text-slate-200 mx-auto mb-3" />
            <p className="text-sm font-medium text-slate-500">No workouts logged yet</p>
            <p className="text-xs text-slate-400 mt-1">Log your first workout to start tracking</p>
          </div>
        )}
        {workouts.map((w) => (
          <div key={w.id} className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm hover:shadow-md transition-shadow group">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-sky-50 flex items-center justify-center shrink-0">
                  <Dumbbell size={18} className="text-sky-500" />
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900 truncate">{w.name}</p>
                  <p className="text-xs text-slate-400 mt-0.5 truncate">
                    {new Date(w.logged_at).toLocaleDateString()} · {w.exercises} exercises
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 sm:gap-6 shrink-0">
                <div className="text-center hidden sm:block">
                  <p className="text-sm font-bold text-slate-900">{w.duration_minutes}</p>
                  <p className="text-xs text-slate-400">min</p>
                </div>
                <div className="text-center hidden sm:block">
                  <p className="text-sm font-bold text-slate-900">{w.calories}</p>
                  <p className="text-xs text-slate-400">kcal</p>
                </div>
                <IntensityBadge level={w.intensity} />
                <button
                  onClick={() => handleDelete(w.id)}
                  className="text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity"
                  aria-label="Delete workout"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {chartData.length > 1 && (
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
          <SectionHeader title="Workout Duration" subtitle="Recent sessions (minutes)" />
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="duration" fill="#0EA5E9" radius={[4, 4, 0, 0]} maxBarSize={24} name="Duration" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-sm rounded-t-3xl sm:rounded-3xl p-6">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-semibold text-slate-900">Log a workout</p>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
              <input
                required
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Workout name (e.g. Leg Day)"
                className="w-full text-sm border border-slate-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100"
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="number"
                  min="0"
                  value={form.exercises}
                  onChange={(e) => setForm((f) => ({ ...f, exercises: e.target.value }))}
                  placeholder="Exercises"
                  className="text-sm border border-slate-200 rounded-xl px-2.5 py-2.5 focus:outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100"
                />
                <input
                  type="number"
                  min="0"
                  value={form.durationMinutes}
                  onChange={(e) => setForm((f) => ({ ...f, durationMinutes: e.target.value }))}
                  placeholder="Minutes"
                  className="text-sm border border-slate-200 rounded-xl px-2.5 py-2.5 focus:outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100"
                />
                <input
                  type="number"
                  min="0"
                  value={form.calories}
                  onChange={(e) => setForm((f) => ({ ...f, calories: e.target.value }))}
                  placeholder="Kcal"
                  className="text-sm border border-slate-200 rounded-xl px-2.5 py-2.5 focus:outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100"
                />
              </div>
              <select
                value={form.intensity}
                onChange={(e) => setForm((f) => ({ ...f, intensity: e.target.value }))}
                className="w-full text-sm border border-slate-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100"
              >
                {INTENSITY_OPTIONS.map((i) => (
                  <option key={i} value={i}>{i} intensity</option>
                ))}
              </select>
              <button
                type="submit"
                disabled={saving}
                className="w-full bg-sky-500 hover:bg-sky-600 disabled:opacity-60 text-white text-sm font-semibold py-3 rounded-xl transition-colors"
              >
                {saving ? "Saving…" : "Save Workout"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
