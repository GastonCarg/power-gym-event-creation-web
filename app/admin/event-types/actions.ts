"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export type EventType = {
  id: string;
  name: string;
  description: string | null;
  icon: string | null;
  color: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

function revalidateEventTypesPaths() {
  revalidatePath("/admin/event-types");
  revalidatePath("/admin/events/new");
}

export async function getAllEventTypes(): Promise<EventType[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("event_types")
    .select("*")
    .eq("is_active", true)
    .order("name", { ascending: true });

  if (error) throw error;
  return data || [];
}

export async function getAllEventTypesAdmin(): Promise<EventType[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("event_types")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function getEventTypeById(id: string): Promise<EventType> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("event_types")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw error;
  if (!data) throw new Error("Tipo de evento no encontrado");

  return data;
}

export async function createEventType(eventTypeData: {
  name: string;
  description?: string;
  icon?: string;
  color?: string;
}) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("event_types")
    .insert({
      name: eventTypeData.name,
      description: eventTypeData.description || null,
      icon: eventTypeData.icon || null,
      color: eventTypeData.color || null,
    })
    .select()
    .single();

  if (error) throw error;
  revalidateEventTypesPaths();
  return data;
}

export async function updateEventType(
  id: string,
  eventTypeData: {
    name?: string;
    description?: string;
    icon?: string;
    color?: string;
    is_active?: boolean;
  }
) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("event_types")
    .update(eventTypeData)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  revalidateEventTypesPaths();
  return data;
}

export async function deleteEventType(id: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("event_types")
    .update({ is_active: false })
    .eq("id", id);

  if (error) throw error;
  revalidateEventTypesPaths();
}

export async function hardDeleteEventType(id: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("event_types")
    .delete()
    .eq("id", id);

  if (error) throw error;
  revalidateEventTypesPaths();
}
