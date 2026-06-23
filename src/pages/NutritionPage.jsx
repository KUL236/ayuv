import { useState, useEffect, useCallback } from "react";
import { Plus, Flame, Zap, Apple, Droplets, Utensils, Trash2, X } from "lucide-react";
import { PieChart as RePieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { useAuth } from "../hooks/useAuth";
import MetricCard from "../components/MetricCard";
import SectionHeader from "../components/SectionHeader";
import { getMeals, addMeal, deleteMeal } from "../lib/api/mealsApi";

const CATEGORY_OPTIONS = ["Breakfast", "Lunch", "Dinner", "Snack"];
const MACRO_COLORS = { protein: "#0EA5E9", carbs: "#10B981", fat: "#F59E0B" };

const emptyForm = { name: "", category: "Snack", calories: "", proteinG: "", carbsG: "", fatG: "" };

export default function NutritionPage() {
  const { user, profile } = useAuth();
  const [meals, setMeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      setMeals(await getMeals(user.id, 50));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { queueMicrotask(() => load()); }, [load]);

  const todayMeals = meals.filter((m) => new Date(m.logged_at).toDateString() === new Date().toDateString());
  const totalCal = todayMeals.reduce((s, m) => s + (m.calories || 0), 0);
  const totalProtein = todayMeals.reduce((s, m) => s + (Number(m.protein_g) || 0), 0);
  const totalCarbs = todayMeals.reduce((s, m) => s + (Number(m.carbs_g) || 0), 0);
  const totalFat = todayMeals.reduce((s, m) => s + (Number(m.fat_g) || 0), 0);

  const macroChart = [
    { name: "Protein", value: totalProtein, color: MACRO_COLORS.protein },
    { name: "Carbs", value: totalCarbs, color: MACRO_COLORS.carbs },
    { name: "Fat", value: totalFat, color: MACRO_COLORS.fat },
  ].filter((m) => m.value > 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await addMeal(user.id, {
        name: form.name,
        category: form.category,
        calories: Number(form.calories) || 0,
        proteinG: Number(form.proteinG) || 0,
        carbsG: Number(form.carbsG) || 0,
        fatG: Number(form.fatG) || 0,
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
    await deleteMeal(id);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Nutrition</h1>
          <p className="text-sm text-slate-400 mt-0.5">Today's food log and macro tracking</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center justify-center gap-2 bg-sky-500 text-white text-sm font-medium px-4 py-2 rounded-xl hover:bg-sky-600 transition-colors"
        >
          <Plus size={14} /> Log Food
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="Calories" value={totalCal.toLocaleString()} icon={Flame} color="coral" />
        <MetricCard label="Protein" value={totalProtein} unit="g" icon={Zap} color="brand" />
        <MetricCard label="Carbs" value={totalCarbs} unit="g" icon={Apple} color="accent" />
        <MetricCard label="Fats" value={totalFat} unit="g" icon={Droplets} color="amber" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
          <SectionHeader title="Today's Meals" subtitle={new Date().toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" })} />
          {!loading && todayMeals.length === 0 && (
            <div className="text-center py-10">
              <Utensils size={24} className="text-slate-200 mx-auto mb-3" />
              <p className="text-sm font-medium text-slate-500">No meals logged today</p>
            </div>
          )}
          <div className="space-y-2">
            {todayMeals.map((m) => (
              <div key={m.id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-50 transition-colors group">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0">
                  <Utensils size={14} className="text-emerald-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-800 truncate">{m.name}</p>
                  <p className="text-xs text-slate-400">
                    {new Date(m.logged_at).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })} · {m.category}
                  </p>
                </div>
                <div className="flex items-center gap-3 sm:gap-4 text-xs text-slate-500 shrink-0">
                  <div className="text-center">
                    <p className="font-semibold text-slate-800">{m.calories}</p>
                    <p className="text-slate-400">kcal</p>
                  </div>
                  <div className="text-center hidden sm:block">
                    <p className="font-semibold text-slate-800">{m.protein_g}g</p>
                    <p className="text-slate-400">protein</p>
                  </div>
                  <button
                    onClick={() => handleDelete(m.id)}
                    className="text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    aria-label="Delete meal"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
          <SectionHeader title="Macros" subtitle="Today's split" />
          {macroChart.length > 0 ? (
            <>
              <div className="flex justify-center mb-4">
                <ResponsiveContainer width={160} height={160}>
                  <RePieChart>
                    <Pie data={macroChart} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value" paddingAngle={4}>
                      {macroChart.map((m, i) => <Cell key={i} fill={m.color} />)}
                    </Pie>
                  </RePieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2">
                {macroChart.map((m) => (
                  <div key={m.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ background: m.color }} />
                      <span className="text-slate-600">{m.name}</span>
                    </div>
                    <span className="font-semibold text-slate-800">{m.value}g</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="text-sm text-slate-400 text-center py-10">Log a meal to see your macro split</p>
          )}
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-sm rounded-t-3xl sm:rounded-3xl p-6">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-semibold text-slate-900">Log a meal</p>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
              <input
                required
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Meal name (e.g. Grilled Chicken Salad)"
                className="w-full text-sm border border-slate-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100"
              />
              <select
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                className="w-full text-sm border border-slate-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100"
              >
                {CATEGORY_OPTIONS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <input
                type="number"
                min="0"
                value={form.calories}
                onChange={(e) => setForm((f) => ({ ...f, calories: e.target.value }))}
                placeholder="Calories (kcal)"
                className="w-full text-sm border border-slate-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100"
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="number"
                  min="0"
                  value={form.proteinG}
                  onChange={(e) => setForm((f) => ({ ...f, proteinG: e.target.value }))}
                  placeholder="Protein g"
                  className="text-sm border border-slate-200 rounded-xl px-2.5 py-2.5 focus:outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100"
                />
                <input
                  type="number"
                  min="0"
                  value={form.carbsG}
                  onChange={(e) => setForm((f) => ({ ...f, carbsG: e.target.value }))}
                  placeholder="Carbs g"
                  className="text-sm border border-slate-200 rounded-xl px-2.5 py-2.5 focus:outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100"
                />
                <input
                  type="number"
                  min="0"
                  value={form.fatG}
                  onChange={(e) => setForm((f) => ({ ...f, fatG: e.target.value }))}
                  placeholder="Fat g"
                  className="text-sm border border-slate-200 rounded-xl px-2.5 py-2.5 focus:outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100"
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="w-full bg-sky-500 hover:bg-sky-600 disabled:opacity-60 text-white text-sm font-semibold py-3 rounded-xl transition-colors"
              >
                {saving ? "Saving…" : "Save Meal"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
