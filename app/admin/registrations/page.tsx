import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createClient } from "@/lib/supabase/server";
import { CheckCircle, Clock, Filter, Search, XCircle } from "lucide-react";

async function updatePaymentStatus(registrationId: string, status: string) {
  "use server"

  const supabase = await createClient()
  await supabase
    .from("registrations")
    .update({
      payment_status: status,
      payment_date: status === "completed" ? new Date().toISOString() : null,
    })
    .eq("id", registrationId)
}

export default async function AdminRegistrationsPage() {
  const supabase = await createClient()

  // Get all registrations with event and user details
  const { data: registrations } = await supabase
    .from("registrations")
    .select(`
      *,
      events(title, event_type, start_date, price),
      profiles(full_name, email)
    `)
    .order("registration_date", { ascending: false })

  // Get unique events for filter
  const { data: events } = await supabase.from("events").select("id, title").order("title")

  const paidCount = registrations?.filter((reg) => reg.payment_status === "completed").length || 0
  const pendingCount = registrations?.filter((reg) => reg.payment_status === "pending").length || 0
  const totalRevenue =
    registrations
      ?.filter((reg) => reg.payment_status === "completed")
      .reduce((sum, reg) => sum + (reg.events?.price || 0), 0) || 0

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Gestión de Inscripciones</h1>
        <p className="text-muted-foreground">Administra todas las inscripciones a eventos</p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-primary/10 rounded-lg">
                <CheckCircle className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{registrations?.length || 0}</p>
                <p className="text-sm text-muted-foreground">Total Inscripciones</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="h-4 w-4 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-green-600">{paidCount}</p>
                <p className="text-sm text-muted-foreground">Pagos Completados</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Clock className="h-4 w-4 text-yellow-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-yellow-600">{pendingCount}</p>
                <p className="text-sm text-muted-foreground">Pagos Pendientes</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-primary/10 rounded-lg">
                <CheckCircle className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-primary">${totalRevenue.toLocaleString("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                <p className="text-sm text-muted-foreground">Ingresos Totales</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filtros
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Buscar por nombre o email..." className="pl-10" />
              </div>
            </div>
            <Select>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filtrar por evento" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los eventos</SelectItem>
                {events?.map((event) => (
                  <SelectItem key={event.id} value={event.id}>
                    {event.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Estado de pago" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los estados</SelectItem>
                <SelectItem value="completed">Pagado</SelectItem>
                <SelectItem value="pending">Pendiente</SelectItem>
                <SelectItem value="failed">Fallido</SelectItem>
              </SelectContent>
            </Select>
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
              <div key={registration.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex-1">
                  <div className="flex items-center gap-4">
                    <div>
                      <p className="font-medium">{registration.profiles?.full_name || "Sin nombre"}</p>
                      <p className="text-sm text-muted-foreground">{registration.profiles?.email}</p>
                    </div>
                    <div className="hidden md:block">
                      <p className="font-medium">{registration.events?.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(registration.events?.start_date || "").toLocaleDateString("es-ES")}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="font-medium">${registration.events?.price}</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(registration.registration_date).toLocaleDateString("es-ES")}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {registration.payment_status === "completed" ? (
                      <Badge variant="default" className="gap-1">
                        <CheckCircle className="h-3 w-3" />
                        Pagado
                      </Badge>
                    ) : registration.payment_status === "pending" ? (
                      <Badge variant="secondary" className="gap-1">
                        <Clock className="h-3 w-3" />
                        Pendiente
                      </Badge>
                    ) : (
                      <Badge variant="destructive" className="gap-1">
                        <XCircle className="h-3 w-3" />
                        Fallido
                      </Badge>
                    )}
                  </div>

                  {registration.payment_status === "pending" && (
                    <form action={updatePaymentStatus.bind(null, registration.id, "completed")}>
                      <Button type="submit" size="sm" variant="outline" className="bg-transparent">
                        Marcar Pagado
                      </Button>
                    </form>
                  )}
                </div>
              </div>
            ))}

            {!registrations?.length && (
              <div className="text-center py-12">
                <CheckCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No hay inscripciones</h3>
                <p className="text-muted-foreground">
                  Las inscripciones aparecerán aquí cuando los usuarios se registren
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
