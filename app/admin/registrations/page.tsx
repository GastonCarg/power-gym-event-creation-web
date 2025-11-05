import { getAllEvents } from "../events/actions";
import { getRegistrationsPage, getRegistrationsStats } from "./actions";
import RegistrationsList from "./registrations-list";

export default async function AdminRegistrationsPage() {
  const { data: initialRegistrations, hasMore } = await getRegistrationsPage(1, 20);

  const events = await getAllEvents();
  const stats = await getRegistrationsStats();

  return (
    <RegistrationsList
      initialRegistrations={initialRegistrations}
      initialHasMore={hasMore}
      events={events || []}
      initialStats={stats}
    />
  );
}
