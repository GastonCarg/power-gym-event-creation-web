import { SupabaseClient } from "@supabase/supabase-js";

export async function getAvailableEvents(supabase: SupabaseClient, excludeEventIds: string[] = []) {
  const query = supabase.from("events").select("*").eq("is_active", true).gte("start_date", new Date().toISOString());

  if (excludeEventIds.length > 0) {
    query.not("id", "in", `(${excludeEventIds.map((id) => `${id}`).join(",")})`);
  }

  const { data, error } = await query.order("start_date", { ascending: true }).limit(5);
  if (error) throw error;
  return data;
}

export async function getAllEvents(supabase: SupabaseClient) {
  const { data, error } = await supabase.from("events").select("*").order("start_date", { ascending: true });
  if (error) throw error;
  return data;
}

export async function getActiveEvents(supabase: SupabaseClient) {
  const { data, error } = await supabase.from("events").select("*").eq("is_active", true);
  if (error) throw error;

  const activeEvents = data?.filter(event => new Date(event.start_date) >= new Date());
  return activeEvents;
}

export async function getUpcomingEvents(supabase: SupabaseClient, limit: number = 5) {
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .eq("is_active", true)
    .gte("start_date", new Date().toISOString())
    .order("start_date", { ascending: true })
    .limit(limit);
  if (error) throw error;
  return data;
}
