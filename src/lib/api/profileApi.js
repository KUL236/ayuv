import { supabase } from "../supabaseClient";

export async function getProfile(userId) {
  const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
  if (error) throw error;
  return data;
}

/**
 * Update profile fields. Accepts camelCase keys and maps to DB columns.
 * @param {string} userId
 * @param {Object} updates - fullName, age, heightCm, currentWeightKg, goalWeightKg, goalType, activityLevel
 */
export async function updateProfile(userId, updates) {
  const payload = {};
  if (updates.fullName !== undefined) payload.full_name = updates.fullName;
  if (updates.age !== undefined) payload.age = updates.age;
  if (updates.heightCm !== undefined) payload.height_cm = updates.heightCm;
  if (updates.currentWeightKg !== undefined) payload.current_weight_kg = updates.currentWeightKg;
  if (updates.goalWeightKg !== undefined) payload.goal_weight_kg = updates.goalWeightKg;
  if (updates.goalType !== undefined) payload.goal_type = updates.goalType;
  if (updates.activityLevel !== undefined) payload.activity_level = updates.activityLevel;

  const { data, error } = await supabase.from("profiles").update(payload).eq("id", userId).select().single();
  if (error) throw error;
  return data;
}
