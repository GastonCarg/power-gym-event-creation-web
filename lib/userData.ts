import { SupabaseClient } from "@supabase/supabase-js";

export async function getUserProfile(supabase: SupabaseClient, userId: string) {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();
  if (error) throw error;
  return data;
}

export async function getUserRegistrations(supabase: SupabaseClient, userId: string) {
  const { data, error } = await supabase
    .from("registrations")
    .select("*, events(*)")
    .eq("user_id", userId);
  if (error) throw error;
  return data;
}

export async function getAvailableEvents(supabase: SupabaseClient, excludeEventIds: string[] = []) {
  const query = supabase.from("events").select("*").eq("is_active", true).gte("start_date", new Date().toISOString());

  if (excludeEventIds.length > 0) {
    query.not("id", "in", `(${excludeEventIds.map((id) => `${id}`).join(",")})`);
  }

  const { data, error } = await query.order("start_date", { ascending: true }).limit(5);
  if (error) throw error;
  return data;
}
