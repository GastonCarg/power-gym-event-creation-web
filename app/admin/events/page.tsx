import { getEventsPage } from "./actions";
import EventsList from "./events-list";

export default async function AdminEventsPage() {
  const result = await getEventsPage();

  return (
    <EventsList
      initialEvents={result.data}
      initialHasMore={result.hasMore}
      initialNextCursor={result.nextCursor}
    />
  );
}
