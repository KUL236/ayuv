import { supabase } from "../supabaseClient";

export async function getHeartRateLogs(userId, limit = 100) {
  const { data, error } = await supabase
    .from("heart_rate_logs")
    .select("*")
    .eq("user_id", userId)
    .order("logged_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data || [];
}

export async function addHeartRateLog(userId, { bpm, source, confidence, deviceName }) {
  const { data, error } = await supabase
    .from("heart_rate_logs")
    .insert({
      user_id: userId,
      bpm,
      source: source || "manual",
      confidence: confidence ?? null,
      device_name: deviceName || null,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteHeartRateLog(id) {
  const { error } = await supabase.from("heart_rate_logs").delete().eq("id", id);
  if (error) throw error;
}

export function getHeartRateStats(logs) {
  if (!logs || logs.length === 0) return { avg: null, min: null, max: null, count: 0 };
  const bpms = logs.map((e) => e.bpm);
  const avg = Math.round(bpms.reduce((a, b) => a + b, 0) / bpms.length);
  return { avg, min: Math.min(...bpms), max: Math.max(...bpms), count: logs.length };
}
