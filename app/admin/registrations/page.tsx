import { getAllEvents } from "@/lib/eventsData";
import { getAllRegistrationsWithDetails, getRegistrationsStats } from "@/lib/registrationsData";
import { createClient } from "@/lib/supabase/server";
import RegistrationsList from "./registrations-list";

export default async function AdminRegistrationsPage() {
  const supabase = await createClient();

  const { data: initialRegistrations, hasMore } = await getAllRegistrationsWithDetails(
    supabase,
    1,
    20
  );

  const events = await getAllEvents(supabase);
  const stats = await getRegistrationsStats(supabase);

  return (
    <RegistrationsList
      initialRegistrations={initialRegistrations}
      initialHasMore={hasMore}
      events={events || []}
      initialStats={stats}
    />
  );
}
