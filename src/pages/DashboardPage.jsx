import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Footprints, Flame, Heart, Dumbbell, Scale, Plus } from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import { useAuth } from "../hooks/useAuth";
import MetricCard from "../components/MetricCard";
import SectionHeader from "../components/SectionHeader";
import IntensityBadge from "../components/IntensityBadge";
import CustomTooltip from "../components/CustomTooltip";
import HeartRateActionButton from "../components/heartrate/HeartRateActionButton";
import { getHeartRateLogs, getHeartRateStats } from "../lib/api/heartRateApi";
import { getWorkouts } from "../lib/api/workoutsApi";
import { getMeals } from "../lib/api/mealsApi";
import { getStepsHistory, getTodaySteps, setTodaySteps } from "../lib/api/stepsApi";
import { getWeightLogs } from "../lib/api/weightApi";

const DAILY_STEP_GOAL = 10000;
const DAILY_CALORIE_GOAL = 2200;

export default function DashboardPage() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();

  const [hrLogs, setHrLogs] = useState([]);
  const [workouts, setWorkouts] = useState([]);
  const [meals, setMeals] = useState([]);
  const [stepsHistory, setStepsHistory] = useState([]);
  const [todaySteps, setTodaySteps_] = useState(null);
  const [weightLogs, setWeightLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stepInput, setStepInput] = useState("");
  const [stepModalOpen, setStepModalOpen] = useState(false);

  const loadAll = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [hr, wk, ml, steps, todaySt, weight] = await Promise.all([
        getHeartRateLogs(user.id, 20),
        getWorkouts(user.id, 5),
        getMeals(user.id, 10),
        getStepsHistory(user.id, 7),
        getTodaySteps(user.id),
        getWeightLogs(user.id, 10),
      ]);
      setHrLogs(hr);
      setWorkouts(wk);
      setMeals(ml);
      setStepsHistory(steps);
      setTodaySteps_(todaySt);
      setWeightLogs(weight);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    // Deferred so the effect callback itself doesn't synchronously call
    // setState on mount (queueMicrotask runs after the effect commits).
    queueMicrotask(() => loadAll());
  }, [loadAll]);

  const handleSaveSteps = async (e) => {
    e.preventDefault();
    if (!stepInput) return;
    await setTodaySteps(user.id, Number(stepInput));
    setStepModalOpen(false);
    setStepInput("");
    loadAll();
  };

  const hrStats = getHeartRateStats(hrLogs);
  const latestHr = hrLogs[0];
  const latestWeight = weightLogs[0];

  const todayMeals = meals.filter((m) => new Date(m.logged_at).toDateString() === new Date().toDateString());
  const caloriesConsumed = todayMeals.reduce((s, m) => s + (m.calories || 0), 0);

  const stepsChartData = stepsHistory.map((s) => ({
    day: new Date(s.log_date).toLocaleDateString(undefined, { weekday: "short" }),
    steps: s.steps,
  }));

  const mealsBarData = meals
    .slice(0, 7)
    .reverse()
    .map((m) => ({ day: new Date(m.logged_at).toLocaleDateString(undefined, { month: "short", day: "numeric" }), calories: m.calories }));

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 18) return "Good afternoon";
    return "Good evening";
  })();

  const firstName = (profile?.full_name || "there").split(" ")[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-slate-400 uppercase tracking-widest mb-1">
            {new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
          </p>
          <h1 className="text-2xl font-semibold text-slate-900">{greeting}, {firstName}</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            {loading
              ? "Loading your data…"
              : latestHr
              ? <>Your last heart rate reading was <span className="text-sky-600 font-semibold">{latestHr.bpm} bpm</span>.</>
              : "Log your first heart rate reading to start tracking trends."}
          </p>
        </div>
      </div>

      {/* Key Metrics — all real data */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="Heart Rate"
          value={latestHr ? latestHr.bpm : "--"}
          unit={latestHr ? "bpm" : undefined}
          icon={Heart}
          color="coral"
          subtitle={hrStats.avg ? `Avg ${hrStats.avg} bpm` : "No readings yet"}
        />
        <MetricCard
          label="Steps Today"
          value={todaySteps ? todaySteps.steps.toLocaleString() : "--"}
          unit={`/ ${(DAILY_STEP_GOAL / 1000).toFixed(0)}k`}
          icon={Footprints}
          color="brand"
          subtitle={todaySteps ? `${Math.round((todaySteps.steps / DAILY_STEP_GOAL) * 100)}% of goal` : "Tap to log"}
        />
        <MetricCard
          label="Calories Today"
          value={caloriesConsumed || "--"}
          unit={caloriesConsumed ? "kcal" : undefined}
          icon={Flame}
          color="amber"
          subtitle={`Target: ${DAILY_CALORIE_GOAL} kcal`}
        />
        <MetricCard
          label="Weight"
          value={latestWeight ? latestWeight.weight_kg : profile?.current_weight_kg ?? "--"}
          unit={latestWeight || profile?.current_weight_kg ? "kg" : undefined}
          icon={Scale}
          color="purple"
          subtitle={profile?.goal_weight_kg ? `Goal: ${profile.goal_weight_kg} kg` : "Set a goal"}
        />
      </div>

      {/* Steps quick-log */}
      <button
        onClick={() => setStepModalOpen(true)}
        className="w-full flex items-center gap-3 bg-white border border-slate-100 rounded-2xl p-4 hover:shadow-md transition-shadow text-left"
      >
        <div className="w-10 h-10 rounded-xl bg-sky-50 flex items-center justify-center shrink-0">
          <Plus size={16} className="text-sky-500" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold text-slate-800">Log today's steps</p>
          <p className="text-xs text-slate-400">Manual entry — connect Google Fit coming soon</p>
        </div>
      </button>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
          <SectionHeader title="Heart Rate Trend" subtitle="Recent readings" action="View all" onAction={() => navigate("/heart-rate")} />
          {hrLogs.length > 1 ? (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={[...hrLogs].reverse().map((l) => ({ time: new Date(l.logged_at).toLocaleDateString(undefined, { month: "short", day: "numeric" }), bpm: l.bpm }))} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
                <defs>
                  <linearGradient id="bpmGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0EA5E9" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#0EA5E9" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                <XAxis dataKey="time" tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="bpm" stroke="#0EA5E9" strokeWidth={2} fill="url(#bpmGrad)" name="Heart Rate" dot={false} activeDot={{ r: 4, fill: "#0EA5E9" }} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <EmptyChartState label="No heart rate data yet" actionLabel="Measure now" onAction={() => navigate("/heart-rate")} />
          )}
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
          <SectionHeader title="Steps This Week" subtitle="Manually logged" />
          {stepsChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={stepsChartData} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="steps" fill="#0EA5E9" radius={[4, 4, 0, 0]} maxBarSize={24} name="Steps" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <EmptyChartState label="No steps logged yet" actionLabel="Log steps" onAction={() => setStepModalOpen(true)} />
          )}
        </div>
      </div>

      {/* Heart Rate quick access */}
      <HeartRateActionButton
        icon={Heart}
        title="Heart Rate"
        subtitle="Measure with camera or connect a smartwatch"
        color="rose"
        onClick={() => navigate("/heart-rate")}
      />

      {/* Calories chart */}
      <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
        <SectionHeader title="Calorie Intake" subtitle="Logged meals" action="Log meal" onAction={() => navigate("/nutrition")} />
        {mealsBarData.length > 0 ? (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={mealsBarData} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="calories" name="Calories" fill="#10B981" radius={[4, 4, 0, 0]} maxBarSize={18} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <EmptyChartState label="No meals logged yet" actionLabel="Log a meal" onAction={() => navigate("/nutrition")} />
        )}
      </div>

      {/* Recent Workouts */}
      <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
        <SectionHeader title="Recent Workouts" subtitle="Last 5 sessions" action="View all" onAction={() => navigate("/fitness")} />
        {workouts.length > 0 ? (
          <div className="space-y-2">
            {workouts.map((w) => (
              <div key={w.id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-50 transition-colors">
                <div className="w-9 h-9 rounded-xl bg-sky-50 flex items-center justify-center shrink-0">
                  <Dumbbell size={15} className="text-sky-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-800 truncate">{w.name}</p>
                  <p className="text-xs text-slate-400">
                    {new Date(w.logged_at).toLocaleDateString()} · {w.duration_minutes} min · {w.exercises} exercises
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <p className="text-sm font-semibold text-slate-800">{w.calories}</p>
                    <p className="text-xs text-slate-400">kcal</p>
                  </div>
                  <IntensityBadge level={w.intensity} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyChartState label="No workouts logged yet" actionLabel="Go to Fitness" onAction={() => navigate("/fitness")} />
        )}
      </div>

      {/* Step log modal */}
      {stepModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-xs">
            <p className="text-sm font-semibold text-slate-900 mb-3">Log today's steps</p>
            <form onSubmit={handleSaveSteps} className="space-y-3">
              <input
                type="number"
                autoFocus
                required
                min="0"
                value={stepInput}
                onChange={(e) => setStepInput(e.target.value)}
                placeholder="e.g. 8500"
                className="w-full text-sm border border-slate-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100"
              />
              <div className="flex gap-2">
                <button type="button" onClick={() => setStepModalOpen(false)} className="flex-1 bg-slate-100 text-slate-600 text-sm font-semibold py-2.5 rounded-xl">
                  Cancel
                </button>
                <button type="submit" className="flex-1 bg-sky-500 hover:bg-sky-600 text-white text-sm font-semibold py-2.5 rounded-xl">
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function EmptyChartState({ label, actionLabel, onAction }) {
  return (
    <div className="h-[200px] flex flex-col items-center justify-center gap-2">
      <p className="text-sm text-slate-400">{label}</p>
      {onAction && (
        <button onClick={onAction} className="text-xs font-medium text-sky-500 hover:text-sky-600">
          {actionLabel} →
        </button>
      )}
    </div>
  );
}
