"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { UserCheck, CreditCard } from "lucide-react"

interface RegistrationFormProps {
  eventId: string
  eventTitle: string
  eventPrice: number
  userId: string
}

export function RegistrationForm({ eventId, eventTitle, eventPrice, userId }: RegistrationFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [step, setStep] = useState<"details" | "payment">("details")

  const [formData, setFormData] = useState({
    emergencyContact: "",
    emergencyPhone: "",
    medicalConditions: "",
    acceptTerms: false,
    acceptWaiver: false,
  })

  const handleDetailsSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!formData.acceptTerms || !formData.acceptWaiver) {
      setError("Debes aceptar los términos y condiciones y la exoneración de responsabilidad")
      return
    }

    setStep("payment")
  }

  const handleRegistration = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const supabase = createClient()

      const { error: insertError } = await supabase.from("registrations").insert({
        event_id: eventId,
        user_id: userId,
        payment_status: "pending",
      })

      if (insertError) throw insertError

      router.push(`/events/${eventId}/registration-success`)
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "Error al procesar la inscripción")
    } finally {
      setIsLoading(false)
    }
  }

  if (step === "payment") {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Información de Pago
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="bg-muted/50 p-4 rounded-lg">
            <h3 className="font-semibold mb-2">Resumen de Inscripción</h3>
            <div className="flex justify-between items-center">
              <span>{eventTitle}</span>
              <span className="font-bold">${eventPrice}</span>
            </div>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-sm text-yellow-800">
              <strong>Nota:</strong> Por el momento, el pago se procesará como pendiente. Podrás completar el pago
              posteriormente desde tu dashboard o contactando al gimnasio.
            </p>
          </div>

          {error && <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-md">{error}</div>}

          <div className="flex gap-4">
            <Button variant="outline" onClick={() => setStep("details")} className="bg-transparent">
              Volver
            </Button>
            <Button onClick={handleRegistration} disabled={isLoading} className="flex-1">
              {isLoading ? "Procesando..." : "Confirmar Inscripción"}
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UserCheck className="h-5 w-5" />
          Información de Inscripción
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleDetailsSubmit} className="space-y-6">
          <div className="grid gap-4">
            <div>
              <Label htmlFor="emergencyContact">Contacto de Emergencia *</Label>
              <Input
                id="emergencyContact"
                value={formData.emergencyContact}
                onChange={(e) => setFormData((prev) => ({ ...prev, emergencyContact: e.target.value }))}
                placeholder="Nombre completo"
                required
              />
            </div>

            <div>
              <Label htmlFor="emergencyPhone">Teléfono de Emergencia *</Label>
              <Input
                id="emergencyPhone"
                type="tel"
                value={formData.emergencyPhone}
                onChange={(e) => setFormData((prev) => ({ ...prev, emergencyPhone: e.target.value }))}
                placeholder="+1 234 567 8900"
                required
              />
            </div>

            <div>
              <Label htmlFor="medicalConditions">Condiciones Médicas</Label>
              <Textarea
                id="medicalConditions"
                value={formData.medicalConditions}
                onChange={(e) => setFormData((prev) => ({ ...prev, medicalConditions: e.target.value }))}
                placeholder="Menciona cualquier condición médica relevante (opcional)"
                rows={3}
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-start space-x-2">
              <Checkbox
                id="acceptTerms"
                checked={formData.acceptTerms}
                onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, acceptTerms: !!checked }))}
              />
              <Label htmlFor="acceptTerms" className="text-sm leading-relaxed">
                Acepto los{" "}
                <a href="#" className="text-primary hover:underline">
                  términos y condiciones
                </a>{" "}
                de Power Gym y entiendo las reglas del evento.
              </Label>
            </div>

            <div className="flex items-start space-x-2">
              <Checkbox
                id="acceptWaiver"
                checked={formData.acceptWaiver}
                onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, acceptWaiver: !!checked }))}
              />
              <Label htmlFor="acceptWaiver" className="text-sm leading-relaxed">
                Acepto la{" "}
                <a href="#" className="text-primary hover:underline">
                  exoneración de responsabilidad
                </a>{" "}
                y entiendo los riesgos asociados con la actividad física.
              </Label>
            </div>
          </div>

          {error && <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-md">{error}</div>}

          <Button type="submit" className="w-full">
            Continuar al Pago
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
