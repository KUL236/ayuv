import { supabase } from "../supabaseClient";

export async function getAiMessages(userId, limit = 50) {
  const { data, error } = await supabase
    .from("ai_messages")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: true })
    .limit(limit);
  if (error) throw error;
  return data || [];
}

export async function addAiMessage(userId, { role, content }) {
  const { data, error } = await supabase
    .from("ai_messages")
    .insert({ user_id: userId, role, content })
    .select()
    .single();
  if (error) throw error;
  return data;
}
