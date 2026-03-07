import { GoBack } from "@/components";
import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui";
import { createClient } from "@/lib/supabase/server";
import {
  Calendar,
  CheckCircle,
  Clock,
  DollarSign,
  XCircle,
} from "lucide-react";
import { notFound } from "next/navigation";

export default async function EventDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  console.log(GoBack);

  // Get event details
  const { data: event } = await supabase
    .from("events")
    .select("*")
    .eq("id", id)
    .single();

  if (!event) {
    notFound();
  }

  // Get registrations for this event
  const { data: registrations } = await supabase
    .from("registrations")
    .select(
      `
      *,
      profiles(full_name, email)
    `
    )
    .eq("event_id", id)
    .order("registration_date", { ascending: false });

  const paidRegistrations =
    registrations?.filter((reg) => reg.payment_status === "completed") || [];
  const pendingRegistrations =
    registrations?.filter((reg) => reg.payment_status === "pending") || [];
  const totalRevenue = paidRegistrations.reduce(
    (sum, reg) => sum + event.price,
    0
  );

  return (
    <div className="p-6 space-y-6">
      {/* <div className="flex items-center gap-4">
        <Link href="/admin/events">
          <Button variant="outline" size="sm" className="gap-2 bg-transparent">
            <ArrowLeft className="h-4 w-4" />
            Volver
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-3xl font-bold">{event.title}</h1>
          <p className="text-muted-foreground">
            Detalles del evento e inscripciones
          </p>
        </div>
        <Link href={`/admin/events/${id}/edit`}>
          <Button className="gap-2">
            <Edit className="h-4 w-4" />
            Editar Evento
          </Button>
        </Link>
      </div> */}

      <GoBack>
        <GoBack.Button href="/admin/events" text="Volver" />
        <GoBack.Title title="Detalles del Evento e inscripciones" />
        <GoBack.Button href={`/admin/events/${id}/edit`} text="Editar Evento" />
      </GoBack>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Event Details */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Información del Evento</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Badge variant={event.is_active ? "default" : "secondary"}>
                  {event.is_active ? "Activo" : "Inactivo"}
                </Badge>
                <Badge variant="outline">
                  {event.event_type.replace("_", " ").toUpperCase()}
                </Badge>
              </div>

              {event.description && (
                <div>
                  <h4 className="font-semibold mb-2">Descripción</h4>
                  <p className="text-muted-foreground">{event.description}</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="font-medium">Fecha de Inicio</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(event.start_date).toLocaleDateString("es-ES", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="font-medium">Hora</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(event.start_date).toLocaleTimeString("es-ES", {
                        hour: "2-digit",
                        minute: "2-digit",
                        timeZone: "UTC",
                      })}{" "}
                      -{" "}
                      {new Date(event.end_date).toLocaleTimeString("es-ES", {
                        hour: "2-digit",
                        minute: "2-digit",
                        timeZone: "UTC",
                      })}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Registrations List */}
          <Card>
            <CardHeader>
              <CardTitle>Lista de Inscripciones</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {registrations?.map((registration) => (
                  <div
                    key={registration.id}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div>
                      <p className="font-medium">
                        {registration.profiles?.full_name ||
                          registration.profiles?.email}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Inscrito el{" "}
                        {new Date(
                          registration.registration_date
                        ).toLocaleDateString("es-ES")}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {registration.payment_status === "completed" ? (
                        <div className="flex items-center gap-1 text-green-600">
                          <CheckCircle className="h-4 w-4" />
                          <span className="text-sm">Pagado</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 text-yellow-600">
                          <XCircle className="h-4 w-4" />
                          <span className="text-sm">Pendiente</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {!registrations?.length && (
                  <p className="text-center text-muted-foreground py-8">
                    No hay inscripciones para este evento
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Stats Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Estadísticas
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-2xl font-bold text-primary">
                  ${event.price}
                </p>
                <p className="text-sm text-muted-foreground">
                  Precio por persona
                </p>
              </div>

              <div>
                <p className="text-2xl font-bold">
                  {registrations?.length || 0}
                </p>
                <p className="text-sm text-muted-foreground">
                  Total inscripciones
                  {event.max_participants && ` / ${event.max_participants}`}
                </p>
              </div>

              <div>
                <p className="text-2xl font-bold text-green-600">
                  {paidRegistrations.length}
                </p>
                <p className="text-sm text-muted-foreground">
                  Pagos completados
                </p>
              </div>

              <div>
                <p className="text-2xl font-bold text-yellow-600">
                  {pendingRegistrations.length}
                </p>
                <p className="text-sm text-muted-foreground">
                  Pagos pendientes
                </p>
              </div>

              <div className="pt-4 border-t">
                <p className="text-2xl font-bold text-primary">
                  $
                  {totalRevenue.toLocaleString("es-AR", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </p>
                <p className="text-sm text-muted-foreground">
                  Ingresos totales
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
