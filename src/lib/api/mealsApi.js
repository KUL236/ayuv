import { supabase } from "../supabaseClient";

export async function getMeals(userId, limit = 50) {
  const { data, error } = await supabase
    .from("meals")
    .select("*")
    .eq("user_id", userId)
    .order("logged_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data || [];
}

export async function addMeal(userId, meal) {
  const { data, error } = await supabase
    .from("meals")
    .insert({
      user_id: userId,
      name: meal.name,
      category: meal.category || "Snack",
      calories: meal.calories ?? 0,
      protein_g: meal.proteinG ?? 0,
      carbs_g: meal.carbsG ?? 0,
      fat_g: meal.fatG ?? 0,
      goal_tag: meal.goalTag || "maintain",
      logged_at: meal.loggedAt || new Date().toISOString(),
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateMeal(id, updates) {
  const payload = {};
  if (updates.name !== undefined) payload.name = updates.name;
  if (updates.category !== undefined) payload.category = updates.category;
  if (updates.calories !== undefined) payload.calories = updates.calories;
  if (updates.proteinG !== undefined) payload.protein_g = updates.proteinG;
  if (updates.carbsG !== undefined) payload.carbs_g = updates.carbsG;
  if (updates.fatG !== undefined) payload.fat_g = updates.fatG;
  const { data, error } = await supabase.from("meals").update(payload).eq("id", id).select().single();
  if (error) throw error;
  return data;
}

export async function deleteMeal(id) {
  const { error } = await supabase.from("meals").delete().eq("id", id);
  if (error) throw error;
}
