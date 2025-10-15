import { StatsCard } from "@/components/stats-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  getActiveEvents,
  getAllEvents,
  getUpcomingEvents,
} from "@/lib/eventsData";
import {
  calculateTotalRevenue,
  getAllRegistrations,
  getPaidRegistrations,
  getRecentRegistrations,
} from "@/lib/registrationsData";
import { createClient } from "@/lib/supabase/server";
import { Calendar, CheckCircle, Clock, DollarSign, Users } from "lucide-react";

export default async function AdminDashboardPage() {
  const supabase = await createClient();

  const events = await getAllEvents(supabase);
  const activeEvents = await getActiveEvents(supabase);
  const upcomingEvents = await getUpcomingEvents(supabase, 5);

  const registrations = await getAllRegistrations(supabase);
  const paidRegistrations = await getPaidRegistrations(supabase);
  const totalRevenue = calculateTotalRevenue(paidRegistrations);
  const recentRegistrations = await getRecentRegistrations(supabase, 5);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          Resumen general de eventos e inscripciones
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Eventos"
          value={events?.length || 0}
          description="Eventos creados"
          icon={Calendar}
        />
        <StatsCard
          title="Eventos Activos"
          value={activeEvents?.length || 0}
          description="Eventos disponibles"
          icon={Clock}
        />
        <StatsCard
          title="Total Inscripciones"
          value={registrations?.length || 0}
          description="Inscripciones realizadas"
          icon={Users}
        />
        <StatsCard
          title="Ingresos Totales"
          value={`$${totalRevenue.toLocaleString("es-AR", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}`}
          description="Pagos completados"
          icon={DollarSign}
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Inscripciones Recientes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentRegistrations?.map((registration) => (
                <div
                  key={registration.id}
                  className="flex items-center justify-between"
                >
                  <div>
                    <p className="font-medium">
                      {registration.profiles?.full_name ||
                        registration.profiles?.email}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {registration.events?.title}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {registration.payment_status === "completed" ? (
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    ) : (
                      <Clock className="h-4 w-4 text-yellow-600" />
                    )}
                    <span className="text-sm capitalize">
                      {registration.payment_status === "completed"
                        ? "Pagado"
                        : "Pendiente"}
                    </span>
                  </div>
                </div>
              ))}
              {!recentRegistrations?.length && (
                <p className="text-muted-foreground text-center py-4">
                  No hay inscripciones recientes
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Próximos Eventos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {upcomingEvents?.map((event) => (
                <div
                  key={event.id}
                  className="flex items-center justify-between"
                >
                  <div>
                    <p className="font-medium">{event.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(event.start_date).toLocaleTimeString("es-ES", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                        timeZone: "UTC",
                      })}{" "}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">${event.price}</p>
                    <p className="text-sm text-muted-foreground">
                      {event.event_type}
                    </p>
                  </div>
                </div>
              ))}
              {!upcomingEvents?.length && (
                <p className="text-muted-foreground text-center py-4">
                  No hay eventos próximos
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
