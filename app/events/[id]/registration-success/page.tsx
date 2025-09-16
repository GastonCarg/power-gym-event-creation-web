import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CheckCircle, Dumbbell } from "lucide-react"
import Link from "next/link"

export default function RegistrationSuccessPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-primary/10 flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="flex flex-col gap-6">
          {/* Power Gym Branding */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Dumbbell className="h-8 w-8 text-primary" />
              <h1 className="text-2xl font-bold text-primary">Power Gym</h1>
            </div>
            <p className="text-muted-foreground">Sistema de Gestión de Eventos</p>
          </div>

          <Card>
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                <CheckCircle className="h-16 w-16 text-green-600" />
              </div>
              <CardTitle className="text-2xl text-green-600">¡Inscripción Exitosa!</CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <p className="text-muted-foreground">
                Te has inscrito correctamente al evento. Recibirás un email de confirmación con los detalles del evento.
              </p>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-sm text-yellow-800">
                  <strong>Importante:</strong> Tu inscripción está pendiente de pago. Puedes completar el pago desde tu
                  dashboard.
                </p>
              </div>

              <div className="space-y-2">
                <Link href="/user/dashboard">
                  <Button className="w-full">Ir a Mi Dashboard</Button>
                </Link>
                <Link href="/user/dashboard">
                  <Button variant="outline" className="w-full bg-transparent">
                    Ver Mis Inscripciones
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
