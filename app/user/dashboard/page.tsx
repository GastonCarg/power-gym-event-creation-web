import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";
import { Calendar, Clock, Dumbbell, LogOut } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function UserDashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const { data: userRegistrations } = await supabase
    .from("registrations")
    .select(`*,events(*)`)
    .eq("user_id", user.id)
    .order("registration_date", { ascending: false });

  const registeredEventIds =
    userRegistrations?.map((reg) => reg.event_id) || [];

  const { data: availableEvents } = await supabase
    .from("events")
    .select("*")
    .eq("is_active", true)
    .gte("start_date", new Date().toISOString())
    .not("id", "in", `(${registeredEventIds.join(",") || "null"})`)
    .order("start_date", { ascending: true });

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-primary/10">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center gap-2">
              <Dumbbell className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-2xl font-bold text-primary">Power Gym</h1>
                <p className="text-sm text-muted-foreground">
                  Bienvenido, {profile?.full_name || user.email}
                </p>
              </div>
            </div>
            <form action="/auth/signout" method="post">
              <Button
                variant="outline"
                size="sm"
                className="gap-2 bg-transparent"
              >
                <LogOut className="h-4 w-4" />
                Cerrar Sesión
              </Button>
            </form>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex justify-between items-center">
          <h2 className="text-2xl font-bold">Mi Dashboard</h2>
          <Link href="/user/registrations">
            <Button variant="outline" className="gap-2 bg-transparent">
              <Calendar className="h-4 w-4" />
              Ver Todas Mis Inscripciones
            </Button>
          </Link>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Available Events */}
          <div>
            <h2 className="text-2xl font-bold mb-6">Eventos Disponibles</h2>
            <div className="space-y-4">
              {availableEvents?.map((event) => (
                <Card key={event.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">{event.title}</CardTitle>
                        <Badge variant="secondary" className="mt-2">
                          {event.event_type.replace("_", " ").toUpperCase()}
                        </Badge>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-primary">
                          ${event.price}
                        </p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground mb-4">
                      {event.description}
                    </p>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {new Date(event.start_date).toLocaleDateString("es-ES")}
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {new Date(event.start_date).toLocaleTimeString(
                          "es-ES",
                          {
                            hour: "2-digit",
                            minute: "2-digit",
                          }
                        )}
                      </div>
                    </div>
                    <Link href={`/events/${event.id}`}>
                      <Button className="w-full">
                        Ver Detalles e Inscribirse
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
              {!availableEvents?.length && (
                <Card>
                  <CardContent className="text-center py-8">
                    <p className="text-muted-foreground">
                      No hay eventos disponibles en este momento
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>

          {/* My Registrations */}
          <div>
            <h2 className="text-2xl font-bold mb-6">Mis Inscripciones</h2>
            <div className="space-y-4">
              {userRegistrations?.map((registration) => (
                <Card key={registration.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">
                          {registration.events?.title}
                        </CardTitle>
                        <Badge
                          variant={
                            registration.payment_status === "completed"
                              ? "default"
                              : "secondary"
                          }
                          className="mt-2"
                        >
                          {registration.payment_status === "completed"
                            ? "Pagado"
                            : "Pendiente"}
                        </Badge>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-bold">
                          ${registration.events?.price}
                        </p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {new Date(
                          registration.events?.start_date || ""
                        ).toLocaleDateString("es-ES")}
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {new Date(
                          registration.events?.start_date || ""
                        ).toLocaleTimeString("es-ES", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                    </div>
                    {registration.payment_status === "pending" && (
                      <Link href={`/payment/${registration.id}`}>
                        <Button
                          variant="outline"
                          className="w-full bg-transparent"
                        >
                          Completar Pago
                        </Button>
                      </Link>
                    )}
                  </CardContent>
                </Card>
              ))}
              {!userRegistrations?.length && (
                <Card>
                  <CardContent className="text-center py-8">
                    <p className="text-muted-foreground">
                      No tienes inscripciones aún
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
