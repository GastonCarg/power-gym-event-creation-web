import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CheckCircle, Dumbbell, Calendar } from "lucide-react"
import Link from "next/link"

export default function PaymentSuccessPage() {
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
              <CardTitle className="text-2xl text-green-600">¡Pago Exitoso!</CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <p className="text-muted-foreground">
                Tu pago ha sido procesado correctamente. Tu inscripción al evento está confirmada.
              </p>

              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-sm text-green-800">
                  <strong>¡Importante!</strong> Recibirás un email de confirmación con los detalles del evento y las
                  instrucciones para el día del evento.
                </p>
              </div>

              <div className="space-y-2">
                <Link href="/user/dashboard">
                  <Button className="w-full">Ir a Mi Dashboard</Button>
                </Link>
                <Link href="/user/registrations">
                  <Button variant="outline" className="w-full gap-2 bg-transparent">
                    <Calendar className="h-4 w-4" />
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
