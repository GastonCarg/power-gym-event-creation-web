"use client";

import { Loader } from "@/components/loader";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar, Loader2, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { deleteEvent, getEventsPage } from "./actions";
import { EventCard } from "./event-card";

type Event = {
  id: string;
  title: string;
  description: string;
  price: number;
  is_active: boolean;
  event_type: string;
  start_date: string;
  end_date: string;
  max_participants?: number;
  registration_count: number;
};

type Props = {
  initialEvents: Event[];
  initialHasMore: boolean;
  initialNextCursor?: string;
};

export default function EventsList({
  initialEvents,
  initialHasMore,
  initialNextCursor,
}: Props) {
  const router = useRouter();
  const [events, setEvents] = useState<Event[]>(initialEvents);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [nextCursor, setNextCursor] = useState<string | undefined>(initialNextCursor);
  const [isLoading, setIsLoading] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);

  const observerTarget = useRef<HTMLDivElement>(null);

  const loadMore = async () => {
    if (isLoading || !hasMore) return;

    setIsLoading(true);
    try {
      const result = await getEventsPage({ cursor: nextCursor });

      setEvents((prev) => [...prev, ...result.data]);
      setNextCursor(result.nextCursor);
      setHasMore(result.hasMore);
    } catch (error) {
      console.error("Error loading more events:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (eventId: string) => {
    await deleteEvent(eventId);
    setEvents((prev) => prev.filter((e) => e.id !== eventId));
  };

  const handleCreateClick = () => {
    setIsNavigating(true);
    router.push("/admin/events/new");
  };

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoading) {
          loadMore();
        }
      },
      { threshold: 0.3 }
    );

    const currentTarget = observerTarget.current;
    if (currentTarget) {
      observer.observe(currentTarget);
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget);
      }
    };
  }, [hasMore, isLoading]);

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Gestión de Eventos</h1>
          <p className="text-muted-foreground">
            Administra todos los eventos del gimnasio
          </p>
        </div>
        <Button className="gap-2" onClick={handleCreateClick} disabled={isNavigating}>
          <Plus className="h-4 w-4" />
          Crear Evento
        </Button>
      </div>

      <div className="grid gap-6">
        {events?.map((event: Event) => (
          <EventCard key={event.id} event={event} onDelete={handleDelete} />
        ))}

        {!events?.length && !isLoading && (
          <Card>
            <CardContent className="text-center py-12">
              <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">
                No hay eventos creados
              </h3>
              <p className="text-muted-foreground mb-4">
                Comienza creando tu primer evento
              </p>
              <Button
                className="gap-2"
                onClick={handleCreateClick}
                disabled={isNavigating}
              >
                <Plus className="h-4 w-4" />
                Crear Primer Evento
              </Button>
            </CardContent>
          </Card>
        )}

        {isLoading && (
          <div className="flex row items-center gap-2 text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Cargando más eventos...</span>
          </div>
        )}

        <div ref={observerTarget} className="h-4" />
      </div>
      {isNavigating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white">
          <Loader />
        </div>
      )}
    </div>
  );
}
