"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export type RegistrationFilters = {
  search?: string;
  eventId?: string;
  paymentStatus?: string;
};

export type PaginatedRegistrationsResult = {
  data: any[];
  totalCount: number;
  hasMore: boolean;
};

export async function getAllRegistrations() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("registrations")
    .select("*, events(title, price)");
  if (error) throw error;
  return data;
}

export async function getPaidRegistrations() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("registrations")
    .select("*, events(price)")
    .eq("payment_status", "completed");
  if (error) throw error;
  return data;
}

export async function getRecentRegistrations(limit: number = 5) {
  const supabase = await createClient();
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

export async function getUserRegistrations(userId: string) {
  const supabase = await createClient();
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

export async function getRegistrationsPage(
  page: number,
  limit: number = 20,
  filters?: RegistrationFilters
): Promise<PaginatedRegistrationsResult> {
  const supabase = await createClient();
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  let query = supabase
    .from("registrations")
    .select(
      `
      *,
      events(title, event_type, start_date, price),
      profiles!user_id(full_name, email)
    `,
      { count: "exact" }
    );

  if (filters?.eventId && filters.eventId !== "all") {
    query = query.eq("event_id", filters.eventId);
  }

  if (filters?.paymentStatus && filters.paymentStatus !== "all") {
    query = query.eq("payment_status", filters.paymentStatus);
  }

  if (filters?.search) {
    const { data: matchingProfiles } = await supabase
      .from("profiles")
      .select("id")
      .or(`full_name.ilike.%${filters.search}%,email.ilike.%${filters.search}%`);

    const matchingIds = matchingProfiles?.map((p) => p.id) || [];
    query = query.in("user_id", matchingIds);
  }

  query = query.order("registration_date", { ascending: false }).range(from, to);
  const { data, error, count } = await query;

  if (error) throw error;

  return {
    data: data || [],
    totalCount: count || 0,
    hasMore: count ? from + limit < count : false,
  };
}

export async function getAllRegistrationsWithDetailsLegacy() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("registrations")
    .select(
      `
      *,
      events(title, event_type, start_date, price),
      profiles(full_name, email)
    `
    )
    .order("registration_date", { ascending: false });
  if (error) throw error;
  return data;
}

export async function getRegistrationsStats() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("registrations")
    .select("payment_status, events!inner(price)");

  if (error) throw error;

  const totalCount = data?.length || 0;
  const paidCount = data?.filter((reg) => reg.payment_status === "completed").length || 0;
  const pendingCount = data?.filter((reg) => reg.payment_status === "pending").length || 0;
  const totalRevenue =
    data
      ?.filter((reg) => reg.payment_status === "completed")
      .reduce((sum, reg) => {
        const events = reg.events as any;
        const price = Array.isArray(events) ? events[0]?.price : events?.price;
        return sum + (price || 0);
      }, 0) || 0;

  return {
    totalCount,
    paidCount,
    pendingCount,
    totalRevenue,
  };
}

export async function updatePaymentStatus(registrationId: string, status: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("registrations")
    .update({
      payment_status: status,
      payment_date: status === "completed" ? new Date().toISOString() : null,
    })
    .eq("id", registrationId);
  if (error) throw error;
  revalidatePath("/admin/registrations");
  return { success: true };
}
