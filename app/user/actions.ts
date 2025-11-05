"use server";

import { createClient } from "@/lib/supabase/server";

export async function getUserProfile(userId: string): Promise<any> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();
  if (error) throw error;
  return data;
}

export async function getUserRegistrations(userId: string): Promise<any[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("registrations")
    .select("*, events(*)")
    .eq("user_id", userId);
  if (error) throw error;
  return data || [];
}

export async function getUserRole(userId: string): Promise<string> {
  const supabase = await createClient();
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .single();
  if (error) throw error;
  if (!profile) throw new Error("Usuario no encontrado");
  return profile.role;
}
