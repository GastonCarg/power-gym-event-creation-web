import { SupabaseClient } from "@supabase/supabase-js";

export async function getAllRegistrations(supabase: SupabaseClient) {
  const { data, error } = await supabase.from("registrations").select("*, events(title, price)");
  if (error) throw error;
  return data;
}

export async function getPaidRegistrations(supabase: SupabaseClient) {
  const { data, error } = await supabase
    .from("registrations")
    .select("*, events(price)")
    .eq("payment_status", "completed");
  if (error) throw error;
  return data;
}

export async function getRecentRegistrations(supabase: SupabaseClient, limit: number = 5) {
  const { data, error } = await supabase
    .from("registrations")
    .select(
      `
      *,
      events(title),
      profiles!user_id(full_name, email)
    `
    )
    .order("registration_date", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data;
}

export async function getUserRegistrations(supabase: SupabaseClient, userId: string) {
  const { data, error } = await supabase
    .from("registrations")
    .select(`
      *,
      events(*)
    `)
    .eq("user_id", userId)
    .order("registration_date", { ascending: false });
  if (error) throw error;
  return data;
}

export function calculateTotalRevenue(paidRegistrations: any[] | null): number {
  return (
    paidRegistrations?.reduce((sum, reg) => {
      return sum + (reg.events?.price || 0);
    }, 0) || 0
  );
}
