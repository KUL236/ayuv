import { supabase } from "../supabaseClient";

function todayDateString() {
  return new Date().toISOString().slice(0, 10);
}

/** Get step logs for the last N days, oldest first (good for charts). */
export async function getStepsHistory(userId, days = 7) {
  const since = new Date();
  since.setDate(since.getDate() - (days - 1));
  const sinceStr = since.toISOString().slice(0, 10);

  const { data, error } = await supabase
    .from("steps_logs")
    .select("*")
    .eq("user_id", userId)
    .gte("log_date", sinceStr)
    .order("log_date", { ascending: true });
  if (error) throw error;
  return data || [];
}

/** Get today's step entry, if any. */
export async function getTodaySteps(userId) {
  const { data, error } = await supabase
    .from("steps_logs")
    .select("*")
    .eq("user_id", userId)
    .eq("log_date", todayDateString())
    .maybeSingle();
  if (error) throw error;
  return data;
}

/** Upsert (create or update) today's manual step count. */
export async function setTodaySteps(userId, steps) {
  const { data, error } = await supabase
    .from("steps_logs")
    .upsert(
      {
        user_id: userId,
        steps,
        log_date: todayDateString(),
        source: "manual",
      },
      { onConflict: "user_id,log_date" }
    )
    .select()
    .single();
  if (error) throw error;
  return data;
}
