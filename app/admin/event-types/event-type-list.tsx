"use client";

import { EventTypeCard } from "./event-type-card";
import type { EventType } from "./actions";

export function EventTypesList({
  initialEventTypes,
}: {
  initialEventTypes: EventType[];
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {initialEventTypes.map((eventType) => (
        <EventTypeCard key={eventType.id} eventType={eventType} />
      ))}
    </div>
  );
}
