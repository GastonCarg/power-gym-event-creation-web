import { StatsCard } from "@/components/stats-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";
import { Calendar, CheckCircle, Clock, DollarSign, Users } from "lucide-react";

export default async function AdminDashboardPage() {
  const supabase = await createClient()

  // Get events statistics
  const { data: events } = await supabase.from("events").select("*")

  const { data: activeEvents } = await supabase.from("events").select("*").eq("is_active", true)

  // Get registrations statistics
  const { data: registrations } = await supabase.from("registrations").select("*, events(title, price)")

  const { data: paidRegistrations } = await supabase
    .from("registrations")
    .select("*, events(price)")
    .eq("payment_status", "completed")

  // Calculate revenue
  const totalRevenue =
    paidRegistrations?.reduce((sum, reg) => {
      return sum + (reg.events?.price || 0)
    }, 0) || 0

  // Get recent registrations
  const { data: recentRegistrations } = await supabase
    .from("registrations")
    .select(`
      *,
      events(title),
      profiles(full_name, email)
    `)
    .order("registration_date", { ascending: false })
    .limit(5)

  // Get upcoming events
  const { data: upcomingEvents } = await supabase
    .from("events")
    .select("*")
    .eq("is_active", true)
    .gte("start_date", new Date().toISOString())
    .order("start_date", { ascending: true })
    .limit(5)

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Resumen general de eventos y inscripciones</p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard title="Total Eventos" value={events?.length || 0} description="Eventos creados" icon={Calendar} />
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
          value={`$${totalRevenue.toFixed(2)}`}
          description="Pagos completados"
          icon={DollarSign}
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Recent Registrations */}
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
                <div key={registration.id} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{registration.profiles?.full_name || registration.profiles?.email}</p>
                    <p className="text-sm text-muted-foreground">{registration.events?.title}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {registration.payment_status === "completed" ? (
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    ) : (
                      <Clock className="h-4 w-4 text-yellow-600" />
                    )}
                    <span className="text-sm capitalize">
                      {registration.payment_status === "completed" ? "Pagado" : "Pendiente"}
                    </span>
                  </div>
                </div>
              ))}
              {!recentRegistrations?.length && (
                <p className="text-muted-foreground text-center py-4">No hay inscripciones recientes</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Upcoming Events */}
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
                <div key={event.id} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{event.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(event.start_date).toLocaleDateString("es-ES", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">${event.price}</p>
                    <p className="text-sm text-muted-foreground">{event.event_type}</p>
                  </div>
                </div>
              ))}
              {!upcomingEvents?.length && (
                <p className="text-muted-foreground text-center py-4">No hay eventos próximos</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
