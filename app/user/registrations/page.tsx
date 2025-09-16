import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Calendar, Clock, DollarSign, ArrowLeft, Dumbbell } from "lucide-react"
import Link from "next/link"
import { redirect } from "next/navigation"

export default async function UserRegistrationsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Get user's registrations
  const { data: registrations } = await supabase
    .from("registrations")
    .select(`
      *,
      events(*)
    `)
    .eq("user_id", user.id)
    .order("registration_date", { ascending: false })

  const upcomingRegistrations = registrations?.filter((reg) => new Date(reg.events?.start_date || "") > new Date())
  const pastRegistrations = registrations?.filter((reg) => new Date(reg.events?.start_date || "") <= new Date())

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-primary/10">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 py-4">
            <Link href="/user/dashboard">
              <Button variant="outline" size="sm" className="gap-2 bg-transparent">
                <ArrowLeft className="h-4 w-4" />
                Volver
              </Button>
            </Link>
            <div className="flex items-center gap-2">
              <Dumbbell className="h-6 w-6 text-primary" />
              <div>
                <h1 className="text-xl font-bold text-primary">Power Gym</h1>
                <p className="text-sm text-muted-foreground">Mis Inscripciones</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {/* Upcoming Events */}
          <div>
            <h2 className="text-2xl font-bold mb-6">Próximos Eventos</h2>
            <div className="grid gap-6 md:grid-cols-2">
              {upcomingRegistrations?.map((registration) => (
                <Card key={registration.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">{registration.events?.title}</CardTitle>
                        <Badge variant="outline" className="mt-2">
                          {registration.events?.event_type.replace("_", " ").toUpperCase()}
                        </Badge>
                      </div>
                      <Badge
                        variant={registration.payment_status === "completed" ? "default" : "secondary"}
                        className="ml-2"
                      >
                        {registration.payment_status === "completed" ? "Pagado" : "Pendiente"}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span>
                          {new Date(registration.events?.start_date || "").toLocaleDateString("es-ES", {
                            day: "numeric",
                            month: "short",
                          })}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span>
                          {new Date(registration.events?.start_date || "").toLocaleTimeString("es-ES", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                        <span className="font-semibold">${registration.events?.price}</span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Link href={`/events/${registration.event_id}`} className="flex-1">
                        <Button variant="outline" size="sm" className="w-full bg-transparent">
                          Ver Evento
                        </Button>
                      </Link>
                      {registration.payment_status === "pending" && (
                        <Button size="sm" className="flex-1">
                          Completar Pago
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}

              {!upcomingRegistrations?.length && (
                <div className="col-span-2">
                  <Card>
                    <CardContent className="text-center py-12">
                      <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg font-semibold mb-2">No tienes eventos próximos</h3>
                      <p className="text-muted-foreground mb-4">Explora los eventos disponibles y regístrate</p>
                      <Link href="/user/dashboard">
                        <Button>Ver Eventos Disponibles</Button>
                      </Link>
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
          </div>

          {/* Past Events */}
          {pastRegistrations && pastRegistrations.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold mb-6">Eventos Pasados</h2>
              <div className="grid gap-4">
                {pastRegistrations.map((registration) => (
                  <Card key={registration.id}>
                    <CardContent className="p-4">
                      <div className="flex justify-between items-center">
                        <div>
                          <h3 className="font-semibold">{registration.events?.title}</h3>
                          <p className="text-sm text-muted-foreground">
                            {new Date(registration.events?.start_date || "").toLocaleDateString("es-ES", {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            })}
                          </p>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="font-semibold">${registration.events?.price}</span>
                          <Badge variant={registration.payment_status === "completed" ? "default" : "secondary"}>
                            {registration.payment_status === "completed" ? "Pagado" : "Pendiente"}
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
