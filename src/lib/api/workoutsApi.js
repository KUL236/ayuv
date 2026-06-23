import { supabase } from "../supabaseClient";

export async function getWorkouts(userId, limit = 50) {
  const { data, error } = await supabase
    .from("workouts")
    .select("*")
    .eq("user_id", userId)
    .order("logged_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data || [];
}

export async function addWorkout(userId, workout) {
  const { data, error } = await supabase
    .from("workouts")
    .insert({
      user_id: userId,
      name: workout.name,
      exercises: workout.exercises ?? 0,
      duration_minutes: workout.durationMinutes ?? 0,
      calories: workout.calories ?? 0,
      intensity: workout.intensity || "Medium",
      goal_tag: workout.goalTag || "maintain",
      notes: workout.notes || null,
      logged_at: workout.loggedAt || new Date().toISOString(),
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateWorkout(id, updates) {
  const payload = {};
  if (updates.name !== undefined) payload.name = updates.name;
  if (updates.exercises !== undefined) payload.exercises = updates.exercises;
  if (updates.durationMinutes !== undefined) payload.duration_minutes = updates.durationMinutes;
  if (updates.calories !== undefined) payload.calories = updates.calories;
  if (updates.intensity !== undefined) payload.intensity = updates.intensity;
  if (updates.notes !== undefined) payload.notes = updates.notes;
  const { data, error } = await supabase.from("workouts").update(payload).eq("id", id).select().single();
  if (error) throw error;
  return data;
}

export async function deleteWorkout(id) {
  const { error } = await supabase.from("workouts").delete().eq("id", id);
  if (error) throw error;
}
