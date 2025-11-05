"use server";

import { PAGE_LIMIT } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export type PaginatedEventsResult = {
  data: any[];
  hasMore: boolean;
  nextCursor?: string;
};

export async function getAvailableEvents(excludeEventIds: string[] = []) {
  const supabase = await createClient();
  const query = supabase
    .from("events")
    .select("*")
    .eq("is_active", true)
    .gte("start_date", new Date().toISOString());

  if (excludeEventIds.length > 0) {
    query.not("id", "in", `(${excludeEventIds.map((id) => `${id}`).join(",")})`);
  }

  const { data, error } = await query.order("start_date", { ascending: true }).limit(5);
  if (error) throw error;
  return data;
}

export async function getAllEvents() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .order("start_date", { ascending: true });
  if (error) throw error;
  return data;
}

export async function getActiveEvents() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .eq("is_active", true);
  if (error) throw error;

  const activeEvents = data?.filter(
    (event) => new Date(event.start_date) >= new Date()
  );
  return activeEvents;
}

export async function getUpcomingEvents(limit: number = 5) {
  const supabase = await createClient();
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

export async function getAllEventsWithRegistrationCount() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("events")
    .select(
      `
      *,
      registrations(count)
    `
    )
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data?.map((event) => ({
    ...event,
    registration_count: Array.isArray(event.registrations)
      ? event.registrations[0]?.count || 0
      : event.registrations?.count || 0,
    registrations: undefined,
  }));
}

export async function getEventsPage(
  options: { cursor?: string; limit?: number } = {}
): Promise<PaginatedEventsResult> {
  const supabase = await createClient();
  const limit = options.limit ?? PAGE_LIMIT;

  let query = supabase
    .from("events")
    .select(
      `
      *,
      registrations(count)
    `
    )
    .order("created_at", { ascending: false })
    .limit(limit + 1); // Fetch one extra to check if there's more

  if (options.cursor) {
    query = query.lt("created_at", options.cursor);
  }

  const { data, error } = await query;

  if (error) throw error;

  const hasMore = data ? data.length > limit : false;
  const events = hasMore ? data.slice(0, limit) : data || [];

  const mappedEvents = events.map((event) => ({
    ...event,
    registration_count: Array.isArray(event.registrations)
      ? event.registrations[0]?.count || 0
      : event.registrations?.count || 0,
    registrations: undefined,
  }));

  return {
    data: mappedEvents,
    hasMore,
    nextCursor:
      hasMore && events.length > 0 ? events[events.length - 1].created_at : undefined,
  };
}

export async function deleteEvent(eventId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("events")
    .delete()
    .eq("id", eventId);

  if (error) throw error;
  console.log({ data });

  revalidatePath("/admin/events");
  return data;
}

export async function createEvent(eventData: {
  title: string;
  description: string;
  event_type: string;
  start_date: string;
  end_date: string;
  max_participants?: string | null;
  price: string;
  is_active: boolean;
  created_by: string;
}) {
  const supabase = await createClient();

  const { data, error } = await supabase.from("events").insert({
    title: eventData.title,
    description: eventData.description,
    event_type: eventData.event_type,
    start_date: eventData.start_date,
    end_date: eventData.end_date,
    max_participants: eventData.max_participants
      ? Number.parseInt(eventData.max_participants)
      : null,
    price: Number.parseFloat(eventData.price),
    is_active: eventData.is_active,
    created_by: eventData.created_by,
  });

  if (error) throw error;

  revalidatePath("/admin/events");
  return data;
}
