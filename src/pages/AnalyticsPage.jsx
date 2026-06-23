import { useState, useEffect, useCallback } from "react";
import { Heart, Flame, Activity, Scale } from "lucide-react";
import {
  LineChart, Line, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart as RePieChart, Pie, Cell,
} from "recharts";
import { useAuth } from "../hooks/useAuth";
import MetricCard from "../components/MetricCard";
import SectionHeader from "../components/SectionHeader";
import CustomTooltip from "../components/CustomTooltip";
import { getHeartRateLogs, getHeartRateStats } from "../lib/api/heartRateApi";
import { getWeightLogs } from "../lib/api/weightApi";
import { getMeals } from "../lib/api/mealsApi";
import { getWorkouts } from "../lib/api/workoutsApi";

export default function AnalyticsPage() {
  const { user } = useAuth();
  const [hrLogs, setHrLogs] = useState([]);
  const [weightLogs, setWeightLogs] = useState([]);
  const [meals, setMeals] = useState([]);
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [hr, weight, ml, wk] = await Promise.all([
        getHeartRateLogs(user.id, 60),
        getWeightLogs(user.id, 60),
        getMeals(user.id, 60),
        getWorkouts(user.id, 60),
      ]);
      setHrLogs(hr);
      setWeightLogs(weight);
      setMeals(ml);
      setWorkouts(wk);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { queueMicrotask(() => load()); }, [load]);

  const hrStats = getHeartRateStats(hrLogs);
  const totalCaloriesBurned = workouts.reduce((s, w) => s + (w.calories || 0), 0);
  const totalCaloriesConsumed = meals.reduce((s, m) => s + (m.calories || 0), 0);

  const macroTotals = meals.reduce(
    (acc, m) => {
      acc.protein += Number(m.protein_g) || 0;
      acc.carbs += Number(m.carbs_g) || 0;
      acc.fat += Number(m.fat_g) || 0;
      return acc;
    },
    { protein: 0, carbs: 0, fat: 0 }
  );
  const macroChart = [
    { name: "Protein", value: Math.round(macroTotals.protein), color: "#0EA5E9" },
    { name: "Carbs", value: Math.round(macroTotals.carbs), color: "#10B981" },
    { name: "Fat", value: Math.round(macroTotals.fat), color: "#F59E0B" },
  ].filter((m) => m.value > 0);

  const hrChartData = [...hrLogs].reverse().slice(-30).map((l) => ({
    time: new Date(l.logged_at).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
    bpm: l.bpm,
  }));

  const weightChartData = [...weightLogs].reverse().map((l) => ({
    date: new Date(l.logged_at).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
    weight: l.weight_kg,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Analytics</h1>
        <p className="text-sm text-slate-400 mt-0.5">{loading ? "Loading your data…" : "Your real health data, over time"}</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="Avg Heart Rate" value={hrStats.avg ?? "--"} unit={hrStats.avg ? "bpm" : undefined} icon={Heart} color="coral" />
        <MetricCard label="HR Range" value={hrStats.min && hrStats.max ? `${hrStats.min}-${hrStats.max}` : "--"} icon={Activity} color="brand" />
        <MetricCard label="Calories Burned" value={totalCaloriesBurned.toLocaleString()} unit="kcal" icon={Flame} color="amber" />
        <MetricCard label="Calories Consumed" value={totalCaloriesConsumed.toLocaleString()} unit="kcal" icon={Scale} color="purple" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
          <SectionHeader title="Heart Rate History" subtitle="All logged readings" />
          {hrChartData.length > 1 ? (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={hrChartData} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
                <defs>
                  <linearGradient id="hrAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F43F5E" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#F43F5E" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                <XAxis dataKey="time" tick={{ fontSize: 10, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="bpm" stroke="#F43F5E" strokeWidth={2} fill="url(#hrAreaGrad)" name="BPM" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-slate-400 text-center py-16">Not enough heart rate data yet</p>
          )}
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
          <SectionHeader title="Macro Distribution" subtitle="All logged meals" />
          {macroChart.length > 0 ? (
            <div className="flex items-center gap-6">
              <ResponsiveContainer width={180} height={200}>
                <RePieChart>
                  <Pie data={macroChart} cx="50%" cy="50%" innerRadius={55} outerRadius={80} dataKey="value" paddingAngle={3}>
                    {macroChart.map((m, i) => <Cell key={i} fill={m.color} />)}
                  </Pie>
                  <Tooltip formatter={(v, n, p) => [`${p.payload.value}g`, p.payload.name]} />
                </RePieChart>
              </ResponsiveContainer>
              <div className="space-y-3 flex-1">
                {macroChart.map((m) => (
                  <div key={m.name} className="flex justify-between text-xs">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full" style={{ background: m.color }} />
                      <span className="font-medium text-slate-600">{m.name}</span>
                    </div>
                    <span className="text-slate-400">{m.value}g</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-400 text-center py-16">Log meals to see your macro split</p>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
        <SectionHeader title="Weight Trend" subtitle="All logged entries" />
        {weightChartData.length > 1 ? (
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={weightChartData} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} domain={["dataMin - 2", "dataMax + 2"]} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="weight" stroke="#8B5CF6" strokeWidth={2} dot={{ r: 3 }} name="Weight (kg)" />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-sm text-slate-400 text-center py-16">Log your weight on the Weight Goal page to see trends here</p>
        )}
      </div>
    </div>
  );
}
