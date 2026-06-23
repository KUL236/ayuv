import { Dumbbell, Utensils, Plus, Check } from "lucide-react";

const intensityColorByType = {
  cardio: "bg-rose-50 text-rose-500",
  strength: "bg-sky-50 text-sky-500",
  flexibility: "bg-violet-50 text-violet-500",
};

export default function AIPlanCard({ plan, onAddExercise, onAddMeal, addedExercises = new Set(), addedMeals = new Set() }) {
  if (!plan) return null;

  return (
    <div className="space-y-4 animate-fade-in-up">
      <div className="bg-gradient-to-br from-sky-50 to-violet-50 rounded-2xl p-5 border border-sky-100">
        <p className="text-sm text-slate-700 leading-relaxed">{plan.summary}</p>
        <div className="flex items-center gap-4 mt-4 flex-wrap">
          <div>
            <p className="text-lg font-bold text-slate-900">{plan.dailyCalorieTarget}</p>
            <p className="text-xs text-slate-500">kcal / day target</p>
          </div>
          {plan.macros && (
            <div className="flex gap-3 text-xs">
              <span className="text-slate-500">P <span className="font-semibold text-slate-700">{plan.macros.proteinG}g</span></span>
              <span className="text-slate-500">C <span className="font-semibold text-slate-700">{plan.macros.carbsG}g</span></span>
              <span className="text-slate-500">F <span className="font-semibold text-slate-700">{plan.macros.fatG}g</span></span>
            </div>
          )}
        </div>
      </div>

      {Array.isArray(plan.exercises) && plan.exercises.length > 0 && (
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <Dumbbell size={15} className="text-sky-500" />
            <p className="text-sm font-semibold text-slate-900">Recommended Exercises</p>
          </div>
          <div className="space-y-2">
            {plan.exercises.map((ex, i) => {
              const added = addedExercises.has(i);
              return (
                <div key={i} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${intensityColorByType[ex.type] || "bg-slate-100 text-slate-500"}`}>
                    <Dumbbell size={13} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">{ex.name}</p>
                    <p className="text-xs text-slate-400 truncate">
                      {ex.durationMinutes} min · {ex.frequency} · {ex.reason}
                    </p>
                  </div>
                  {onAddExercise && (
                    <button
                      onClick={() => onAddExercise(ex, i)}
                      disabled={added}
                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                        added ? "bg-emerald-50 text-emerald-500" : "bg-sky-50 text-sky-500 hover:bg-sky-100"
                      }`}
                      aria-label={added ? "Added" : "Add to workouts"}
                    >
                      {added ? <Check size={13} /> : <Plus size={13} />}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {Array.isArray(plan.meals) && plan.meals.length > 0 && (
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <Utensils size={15} className="text-emerald-500" />
            <p className="text-sm font-semibold text-slate-900">Recommended Meals</p>
          </div>
          <div className="space-y-2">
            {plan.meals.map((meal, i) => {
              const added = addedMeals.has(i);
              return (
                <div key={i} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center shrink-0">
                    <Utensils size={13} className="text-emerald-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">{meal.name}</p>
                    <p className="text-xs text-slate-400 truncate">
                      {meal.category} · {meal.calories} kcal · P{meal.proteinG}g C{meal.carbsG}g F{meal.fatG}g
                    </p>
                  </div>
                  {onAddMeal && (
                    <button
                      onClick={() => onAddMeal(meal, i)}
                      disabled={added}
                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                        added ? "bg-emerald-50 text-emerald-500" : "bg-sky-50 text-sky-500 hover:bg-sky-100"
                      }`}
                      aria-label={added ? "Added" : "Add to meals"}
                    >
                      {added ? <Check size={13} /> : <Plus size={13} />}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
