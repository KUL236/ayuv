import { useState, useEffect, useCallback } from "react";
import { TrendingDown, TrendingUp, Minus, Sparkles, Loader2, AlertCircle, Plus, Trash2 } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useAuth } from "../hooks/useAuth";
import SectionHeader from "../components/SectionHeader";
import MetricCard from "../components/MetricCard";
import EditableField from "../components/EditableField";
import AIPlanCard from "../components/AIPlanCard";
import CustomTooltip from "../components/CustomTooltip";
import { getWeightLogs, addWeightLog, deleteWeightLog } from "../lib/api/weightApi";
import { updateProfile } from "../lib/api/profileApi";
import { addWorkout } from "../lib/api/workoutsApi";
import { addMeal } from "../lib/api/mealsApi";
import { generateHealthPlan } from "../lib/api/aiApi";

const GOAL_OPTIONS = [
  { value: "lose", label: "Lose Weight", icon: TrendingDown, color: "rose" },
  { value: "gain", label: "Gain Weight", icon: TrendingUp, color: "emerald" },
  { value: "maintain", label: "Maintain", icon: Minus, color: "sky" },
];

const ACTIVITY_OPTIONS = [
  { value: "sedentary", label: "Sedentary" },
  { value: "light", label: "Lightly Active" },
  { value: "moderate", label: "Moderately Active" },
  { value: "active", label: "Active" },
  { value: "very_active", label: "Very Active" },
];

export default function WeightGoalPage() {
  const { user, profile, refreshProfile } = useAuth();
  const [weightLogs, setWeightLogs] = useState([]);
  const [newWeight, setNewWeight] = useState("");
  const [loadingLogs, setLoadingLogs] = useState(true);
  const [plan, setPlan] = useState(null);
  const [planLoading, setPlanLoading] = useState(false);
  const [planError, setPlanError] = useState(null);
  const [addedExercises, setAddedExercises] = useState(new Set());
  const [addedMeals, setAddedMeals] = useState(new Set());

  const loadLogs = useCallback(async () => {
    if (!user) return;
    setLoadingLogs(true);
    try {
      const logs = await getWeightLogs(user.id, 30);
      setWeightLogs(logs);
    } finally {
      setLoadingLogs(false);
    }
  }, [user]);

  useEffect(() => {
    queueMicrotask(() => loadLogs());
  }, [loadLogs]);

  const handleGoalChange = async (goalType) => {
    await updateProfile(user.id, { goalType });
    await refreshProfile();
  };

  const handleSetGoalWeight = async (val) => {
    await updateProfile(user.id, { goalWeightKg: val });
    await refreshProfile();
  };

  const handleSetHeight = async (val) => {
    await updateProfile(user.id, { heightCm: val });
    await refreshProfile();
  };

  const handleSetActivity = async (val) => {
    await updateProfile(user.id, { activityLevel: val });
    await refreshProfile();
  };

  const handleLogWeight = async (e) => {
    e.preventDefault();
    if (!newWeight) return;
    const weightKg = Number(newWeight);
    await addWeightLog(user.id, { weightKg });
    await updateProfile(user.id, { currentWeightKg: weightKg });
    await refreshProfile();
    setNewWeight("");
    loadLogs();
  };

  const handleDeleteLog = async (id) => {
    await deleteWeightLog(id);
    loadLogs();
  };

  const handleGeneratePlan = async () => {
    setPlanError(null);
    setPlanLoading(true);
    setAddedExercises(new Set());
    setAddedMeals(new Set());
    try {
      const result = await generateHealthPlan({
        goalType: profile?.goal_type || "maintain",
        currentWeightKg: profile?.current_weight_kg,
        goalWeightKg: profile?.goal_weight_kg,
        heightCm: profile?.height_cm,
        age: profile?.age,
        activityLevel: profile?.activity_level,
      });
      setPlan(result);
    } catch (err) {
      setPlanError(err.message || "Couldn't generate a plan. Please try again.");
    } finally {
      setPlanLoading(false);
    }
  };

  const handleAddExercise = async (ex, idx) => {
    await addWorkout(user.id, {
      name: ex.name,
      exercises: 1,
      durationMinutes: ex.durationMinutes,
      calories: 0,
      intensity: ex.type === "cardio" ? "High" : ex.type === "strength" ? "Medium" : "Low",
      goalTag: profile?.goal_type || "maintain",
      notes: ex.reason,
    });
    setAddedExercises((prev) => new Set(prev).add(idx));
  };

  const handleAddMeal = async (meal, idx) => {
    await addMeal(user.id, {
      name: meal.name,
      category: meal.category,
      calories: meal.calories,
      proteinG: meal.proteinG,
      carbsG: meal.carbsG,
      fatG: meal.fatG,
      goalTag: profile?.goal_type || "maintain",
    });
    setAddedMeals((prev) => new Set(prev).add(idx));
  };

  const chartData = [...weightLogs]
    .sort((a, b) => new Date(a.logged_at) - new Date(b.logged_at))
    .map((l) => ({
      date: new Date(l.logged_at).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
      weight: l.weight_kg,
    }));

  const goalType = profile?.goal_type || "maintain";
  const currentWeight = profile?.current_weight_kg;
  const goalWeight = profile?.goal_weight_kg;
  const remaining = currentWeight != null && goalWeight != null ? (currentWeight - goalWeight).toFixed(1) : null;

  return (
    <div className="space-y-6 pb-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Weight Goal</h1>
        <p className="text-sm text-slate-400 mt-0.5">Track your weight and get a personalized plan</p>
      </div>

      {/* Goal type selector */}
      <div className="grid grid-cols-3 gap-3">
        {GOAL_OPTIONS.map((opt) => {
          const active = goalType === opt.value;
          return (
            <button
              key={opt.value}
              onClick={() => handleGoalChange(opt.value)}
              className={`flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all ${
                active ? "bg-sky-50 border-sky-200" : "bg-white border-slate-100 hover:border-slate-200"
              }`}
            >
              <opt.icon size={20} className={active ? "text-sky-500" : "text-slate-400"} />
              <span className={`text-xs font-semibold ${active ? "text-sky-700" : "text-slate-500"}`}>{opt.label}</span>
            </button>
          );
        })}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="Current Weight" value={currentWeight ?? "--"} unit={currentWeight ? "kg" : undefined} icon={TrendingDown} color="brand" />
        <MetricCard label="Goal Weight" value={goalWeight ?? "--"} unit={goalWeight ? "kg" : undefined} icon={TrendingUp} color="accent" />
        <MetricCard
          label={remaining != null && remaining > 0 ? "To Lose" : "To Go"}
          value={remaining != null ? Math.abs(remaining) : "--"}
          unit={remaining != null ? "kg" : undefined}
          icon={Minus}
          color="amber"
        />
        <MetricCard label="Logged Entries" value={weightLogs.length} icon={TrendingDown} color="purple" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Profile editable fields */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
          <SectionHeader title="Your Details" subtitle="Used to personalize your plan" />
          <EditableField label="Goal weight" value={goalWeight} unit="kg" onSave={handleSetGoalWeight} />
          <EditableField label="Height" value={profile?.height_cm} unit="cm" onSave={handleSetHeight} />
          <EditableField
            label="Activity level"
            value={profile?.activity_level}
            onSave={handleSetActivity}
            options={ACTIVITY_OPTIONS}
          />
        </div>

        {/* Log weight form */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
          <SectionHeader title="Log Today's Weight" />
          <form onSubmit={handleLogWeight} className="flex gap-2">
            <input
              type="number"
              step="0.1"
              required
              value={newWeight}
              onChange={(e) => setNewWeight(e.target.value)}
              placeholder="e.g. 58.4"
              className="flex-1 text-sm border border-slate-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100"
            />
            <button
              type="submit"
              className="flex items-center gap-1.5 bg-sky-500 hover:bg-sky-600 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors"
            >
              <Plus size={14} /> Log
            </button>
          </form>
          {loadingLogs && <p className="text-xs text-slate-400 mt-3">Loading entries…</p>}
          {!loadingLogs && weightLogs.length > 0 && (
            <div className="mt-4 max-h-32 overflow-y-auto space-y-1">
              {weightLogs.slice(0, 5).map((log) => (
                <div key={log.id} className="flex items-center justify-between text-xs text-slate-500 py-1 group">
                  <span>{new Date(log.logged_at).toLocaleDateString()}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-700">{log.weight_kg} kg</span>
                    <button
                      onClick={() => handleDeleteLog(log.id)}
                      className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-rose-500 transition-opacity"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Weight trend chart */}
      {chartData.length > 1 && (
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
          <SectionHeader title="Weight Trend" subtitle="Your logged history" />
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} domain={["dataMin - 2", "dataMax + 2"]} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="weight" stroke="#0EA5E9" strokeWidth={2} dot={{ r: 3, fill: "#0EA5E9" }} name="Weight (kg)" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* AI Plan generator */}
      <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
        <div className="flex items-center justify-between mb-1 flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-violet-500" />
            <p className="text-sm font-semibold text-slate-900">AI Exercise & Diet Plan</p>
          </div>
          <button
            onClick={handleGeneratePlan}
            disabled={planLoading}
            className="flex items-center gap-2 bg-violet-500 hover:bg-violet-600 disabled:opacity-60 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors"
          >
            {planLoading && <Loader2 size={14} className="animate-spin" />}
            {planLoading ? "Generating…" : plan ? "Regenerate" : "Generate Plan"}
          </button>
        </div>
        <p className="text-xs text-slate-400 mb-4">
          Personalized to your {goalType} goal using your weight, height, and activity level.
        </p>

        {planError && (
          <div className="flex items-start gap-2 bg-rose-50 text-rose-600 text-xs rounded-xl p-3 mb-4">
            <AlertCircle size={14} className="shrink-0 mt-0.5" />
            <span>{planError}</span>
          </div>
        )}

        <AIPlanCard
          plan={plan}
          onAddExercise={handleAddExercise}
          onAddMeal={handleAddMeal}
          addedExercises={addedExercises}
          addedMeals={addedMeals}
        />
      </div>
    </div>
  );
}
