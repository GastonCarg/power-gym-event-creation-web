import { RegistrationForm } from "@/components/registration-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";
import { ArrowLeft, Calendar, Clock, DollarSign, Dumbbell } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

export default async function RegisterEventPage({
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

  if (existingRegistration) {
    redirect(`/events/${id}`);
  }

  // Check if event is full
  const { data: registrations } = await supabase
    .from("registrations")
    .select("id")
    .eq("event_id", id);

  const registrationCount = registrations?.length || 0;
  const isEventFull =
    event.max_participants && registrationCount >= event.max_participants;

  if (isEventFull) {
    redirect(`/events/${id}`);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-primary/10">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 py-4">
            <Link href={`/events/${id}`}>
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
          {/* Registration Form */}
          <div className="lg:col-span-2">
            <div className="mb-6">
              <h1 className="text-3xl font-bold mb-2">Inscripción al Evento</h1>
              <p className="text-muted-foreground">
                Completa tu inscripción para {event.title}
              </p>
            </div>

            <RegistrationForm
              eventId={id}
              eventTitle={event.title}
              eventPrice={event.price}
              userId={user.id}
            />
          </div>

          {/* Event Summary */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Resumen del Evento</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-semibold text-lg">{event.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    {event.event_type.replace("_", " ").toUpperCase()}
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span>
                      {new Date(event.start_date).toLocaleDateString("es-ES", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span>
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
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-sm">
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                    <span className="font-semibold">${event.price}</span>
                  </div>
                </div>

                {event.description && (
                  <div className="pt-4 border-t">
                    <p className="text-sm text-muted-foreground">
                      {event.description}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
