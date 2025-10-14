import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";
import { Calendar, Clock, Edit, Eye, Plus, Users } from "lucide-react";
import Link from "next/link";

type RegistrationCount = { count: number };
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
  registrations: RegistrationCount[] | RegistrationCount | null;
};

export default async function AdminEventsPage() {
  const supabase = await createClient();

  // Get all events with registration counts
  const { data: events } = await supabase
    .from("events")
    .select(
      `
      *,
      registrations(count)
    `
    )
    .order("created_at", { ascending: false });

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Gestión de Eventos</h1>
          <p className="text-muted-foreground">
            Administra todos los eventos del gimnasio
          </p>
        </div>
        <Link href="/admin/events/new">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Crear Evento
          </Button>
        </Link>
      </div>

      <div className="grid gap-6">
        {events?.map((event: Event) => {
          const registrationCount = Array.isArray(event.registrations)
            ? event.registrations.length
            : event.registrations?.count || 0;

          return (
            <Card key={event.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="space-y-2">
                    <CardTitle className="text-xl">{event.title}</CardTitle>
                    <div className="flex gap-2">
                      <Badge
                        variant={event.is_active ? "default" : "secondary"}
                      >
                        {event.is_active ? "Activo" : "Inactivo"}
                      </Badge>
                      <Badge variant="outline">
                        {event.event_type.replace("_", " ").toUpperCase()}
                      </Badge>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-primary">
                      ${event.price}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {registrationCount}/{event.max_participants || "∞"}{" "}
                      inscritos
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4 line-clamp-2">
                  {event.description}
                </p>

                <div className="flex items-center gap-6 text-sm text-muted-foreground mb-4">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    {new Date(event.start_date).toLocaleDateString("es-ES", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {new Date(event.start_date).toLocaleTimeString("es-ES", {
                      hour: "2-digit",
                      minute: "2-digit",
                      timeZone: "UTC",
                    })}
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    {registrationCount} inscripciones
                  </div>
                </div>

                <div className="flex gap-2">
                  <Link href={`/admin/events/${event.id}`}>
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-2 bg-transparent"
                    >
                      <Eye className="h-4 w-4" />
                      Ver Detalles
                    </Button>
                  </Link>
                  <Link href={`/admin/events/${event.id}/edit`}>
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-2 bg-transparent"
                    >
                      <Edit className="h-4 w-4" />
                      Editar
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          );
        })}

        {!events?.length && (
          <Card>
            <CardContent className="text-center py-12">
              <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">
                No hay eventos creados
              </h3>
              <p className="text-muted-foreground mb-4">
                Comienza creando tu primer evento
              </p>
              <Link href="/admin/events/new">
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  Crear Primer Evento
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
