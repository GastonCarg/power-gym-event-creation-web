import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";
import {
  ArrowLeft,
  Calendar,
  Clock,
  DollarSign,
  Dumbbell,
  Users,
} from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

export default async function EventDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  // Get event details
  const { data: event } = await supabase
    .from("events")
    .select("*")
    .eq("id", id)
    .eq("is_active", true)
    .single();

  if (!event) {
    notFound();
  }

  // Check if user is already registered
  const { data: existingRegistration } = await supabase
    .from("registrations")
    .select("*")
    .eq("event_id", id)
    .eq("user_id", user.id)
    .single();

  // Get registration count
  const { data: registrations } = await supabase
    .from("registrations")
    .select("id")
    .eq("event_id", id);

  const registrationCount = registrations?.length || 0;
  const isEventFull =
    event.max_participants && registrationCount >= event.max_participants;

  const handleRegistration = async () => {
    "use server";

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const { error } = await supabase.from("registrations").insert({
      event_id: id,
      user_id: user.id,
      payment_status: "pending",
    });

    if (!error) {
      redirect(`/events/${id}/registration-success`);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-primary/10">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 py-4">
            <Link href="/user/dashboard">
              <Button
                variant="outline"
                size="sm"
                className="gap-2 bg-transparent"
              >
                <ArrowLeft className="h-4 w-4" />
                Volver
              </Button>
            </Link>
            <div className="flex items-center gap-2">
              <Dumbbell className="h-6 w-6 text-primary" />
              <h1 className="text-xl font-bold text-primary">Power Gym</h1>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Event Details */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="space-y-4">
                  <div>
                    <CardTitle className="text-2xl mb-2">
                      {event.title}
                    </CardTitle>
                    <div className="flex gap-2">
                      <Badge variant="default">
                        {event.event_type.replace("_", " ").toUpperCase()}
                      </Badge>
                      {isEventFull && (
                        <Badge variant="destructive">Completo</Badge>
                      )}
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {event.description && (
                  <div>
                    <h3 className="font-semibold mb-2">Descripción</h3>
                    <p className="text-muted-foreground leading-relaxed">
                      {event.description}
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                    <Calendar className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium">Fecha</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(event.start_date).toLocaleDateString(
                          "es-ES",
                          {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          }
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                    <Clock className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium">Horario</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(event.start_date).toLocaleTimeString(
                          "es-ES",
                          {
                            hour: "2-digit",
                            minute: "2-digit",
                            timeZone: "UTC",
                          }
                        )}{" "}
                        -{" "}
                        {new Date(event.end_date).toLocaleTimeString("es-ES", {
                          hour: "2-digit",
                          minute: "2-digit",
                          timeZone: "UTC",
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                    <Users className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium">Participantes</p>
                      <p className="text-sm text-muted-foreground">
                        {registrationCount}
                        {event.max_participants
                          ? ` / ${event.max_participants}`
                          : ""}{" "}
                        inscritos
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                    <DollarSign className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium">Precio</p>
                      <p className="text-sm text-muted-foreground">
                        ${event.price}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Registration Card */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Inscripción</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <p className="text-3xl font-bold text-primary">
                    ${event.price}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Precio por persona
                  </p>
                </div>

                {existingRegistration ? (
                  <div className="text-center space-y-2">
                    <Badge variant="default" className="mb-2">
                      Ya estás inscrito
                    </Badge>
                    <p className="text-sm text-muted-foreground">
                      Estado del pago:{" "}
                      {existingRegistration.payment_status === "completed"
                        ? "Completado"
                        : "Pendiente"}
                    </p>
                    {existingRegistration.payment_status === "pending" && (
                      <Button
                        className="w-full bg-transparent"
                        variant="outline"
                      >
                        Completar Pago
                      </Button>
                    )}
                  </div>
                ) : isEventFull ? (
                  <div className="text-center">
                    <Button disabled className="w-full">
                      Evento Completo
                    </Button>
                    <p className="text-sm text-muted-foreground mt-2">
                      No hay cupos disponibles
                    </p>
                  </div>
                ) : (
                  <form action={handleRegistration}>
                    <Button type="submit" className="w-full">
                      Inscribirse Ahora
                    </Button>
                    <p className="text-xs text-muted-foreground mt-2 text-center">
                      Podrás completar el pago después de inscribirte
                    </p>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
