"use server";

import { createClient } from "@/lib/supabase/server";
import {
  getAllRegistrationsWithDetails,
  updatePaymentStatus as updatePaymentStatusLib,
  type RegistrationFilters,
} from "@/lib/registrationsData";
import { revalidatePath } from "next/cache";

export async function getRegistrationsPage(
  page: number,
  limit: number = 20,
  filters?: RegistrationFilters
) {
  const supabase = await createClient();
  return await getAllRegistrationsWithDetails(supabase, page, limit, filters);
}

export async function updatePaymentStatus(registrationId: string, status: string) {
  const supabase = await createClient();
  await updatePaymentStatusLib(supabase, registrationId, status);
  revalidatePath("/admin/registrations");
  return { success: true };
}
