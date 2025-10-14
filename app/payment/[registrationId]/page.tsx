import { PaymentForm } from "@/components/payment-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";
import { ArrowLeft, Calendar, Clock, Dumbbell } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

export default async function PaymentPage({
  params,
}: {
  params: Promise<{ registrationId: string }>;
}) {
  const { registrationId } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  // Get registration details
  const { data: registration } = await supabase
    .from("registrations")
    .select(
      `
      *,
      events(*)
    `
    )
    .eq("id", registrationId)
    .eq("user_id", user.id)
    .single();

  if (!registration) {
    notFound();
  }

  // If already paid, redirect to success
  if (registration.payment_status === "completed") {
    redirect("/payment/success");
  }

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
          {/* Payment Form */}
          <div className="lg:col-span-2">
            <div className="mb-6">
              <h1 className="text-3xl font-bold mb-2">Completar Pago</h1>
              <p className="text-muted-foreground">
                Finaliza tu inscripción al evento
              </p>
            </div>

            <PaymentForm
              registrationId={registrationId}
              eventTitle={registration.events?.title || ""}
              amount={registration.events?.price || 0}
            />
          </div>

          {/* Event Summary */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Detalles del Evento</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-semibold text-lg">
                    {registration.events?.title}
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    {registration.events?.event_type
                      .replace("_", " ")
                      .toUpperCase()}
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span>
                      {new Date(
                        registration.events?.start_date || ""
                      ).toLocaleDateString("es-ES", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span>
                      {new Date(
                        registration.events?.start_date || ""
                      ).toLocaleTimeString("es-ES", {
                        hour: "2-digit",
                        minute: "2-digit",
                        timeZone: "UTC",
                      })}{" "}
                      -{" "}
                      {new Date(
                        registration.events?.end_date || ""
                      ).toLocaleTimeString("es-ES", {
                        hour: "2-digit",
                        minute: "2-digit",
                        timeZone: "UTC",
                      })}
                    </span>
                  </div>
                </div>

                {registration.events?.description && (
                  <div className="pt-4 border-t">
                    <p className="text-sm text-muted-foreground">
                      {registration.events.description}
                    </p>
                  </div>
                )}

                <div className="pt-4 border-t">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold">Total a Pagar:</span>
                    <span className="text-2xl font-bold text-primary">
                      ${registration.events?.price}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
