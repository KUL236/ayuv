import { supabase } from "../supabaseClient";

/** Get all weight logs for the current user, newest first. */
export async function getWeightLogs(userId, limit = 90) {
  const { data, error } = await supabase
    .from("weight_logs")
    .select("*")
    .eq("user_id", userId)
    .order("logged_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data || [];
}

/** Add a new weight entry. */
export async function addWeightLog(userId, { weightKg, note, loggedAt }) {
  const { data, error } = await supabase
    .from("weight_logs")
    .insert({
      user_id: userId,
      weight_kg: weightKg,
      note: note || null,
      logged_at: loggedAt || new Date().toISOString(),
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

/** Update an existing weight entry. */
export async function updateWeightLog(id, updates) {
  const payload = {};
  if (updates.weightKg != null) payload.weight_kg = updates.weightKg;
  if (updates.note !== undefined) payload.note = updates.note;
  const { data, error } = await supabase.from("weight_logs").update(payload).eq("id", id).select().single();
  if (error) throw error;
  return data;
}

/** Delete a weight entry. */
export async function deleteWeightLog(id) {
  const { error } = await supabase.from("weight_logs").delete().eq("id", id);
  if (error) throw error;
}
