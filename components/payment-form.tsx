"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { CreditCard, Lock, CheckCircle } from "lucide-react"

interface PaymentFormProps {
  registrationId: string
  eventTitle: string
  amount: number
  onSuccess?: () => void
}

export function PaymentForm({ registrationId, eventTitle, amount, onSuccess }: PaymentFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [paymentMethod, setPaymentMethod] = useState<"card" | "transfer">("card")

  const [cardData, setCardData] = useState({
    cardNumber: "",
    expiryDate: "",
    cvv: "",
    cardholderName: "",
  })

  const [transferData, setTransferData] = useState({
    bankAccount: "",
    accountHolder: "",
    transferReference: "",
  })

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      // Simulate payment processing
      await new Promise((resolve) => setTimeout(resolve, 2000))

      // Simulate random payment success/failure for demo
      const isSuccess = Math.random() > 0.1 // 90% success rate

      if (!isSuccess) {
        throw new Error("El pago fue rechazado. Por favor, verifica tus datos e intenta nuevamente.")
      }

      // Update payment status in database
      const supabase = createClient()
      const { error: updateError } = await supabase
        .from("registrations")
        .update({
          payment_status: "completed",
          payment_date: new Date().toISOString(),
        })
        .eq("id", registrationId)

      if (updateError) throw updateError

      // Call success callback or redirect
      if (onSuccess) {
        onSuccess()
      } else {
        router.push("/payment/success")
      }
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "Error al procesar el pago")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="h-5 w-5" />
          Completar Pago
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Payment Summary */}
        <div className="bg-muted/50 p-4 rounded-lg">
          <h3 className="font-semibold mb-2">Resumen del Pago</h3>
          <div className="flex justify-between items-center">
            <span>{eventTitle}</span>
            <span className="text-2xl font-bold text-primary">${amount.toFixed(2)}</span>
          </div>
        </div>

        {/* Payment Method Selection */}
        <div>
          <Label className="text-base font-semibold">Método de Pago</Label>
          <div className="grid grid-cols-2 gap-4 mt-2">
            <Button
              type="button"
              variant={paymentMethod === "card" ? "default" : "outline"}
              onClick={() => setPaymentMethod("card")}
              className="h-12 gap-2"
            >
              <CreditCard className="h-4 w-4" />
              Tarjeta
            </Button>
            <Button
              type="button"
              variant={paymentMethod === "transfer" ? "default" : "outline"}
              onClick={() => setPaymentMethod("transfer")}
              className="h-12 gap-2"
            >
              <CheckCircle className="h-4 w-4" />
              Transferencia
            </Button>
          </div>
        </div>

        <Separator />

        <form onSubmit={handlePayment} className="space-y-6">
          {paymentMethod === "card" ? (
            <div className="space-y-4">
              <div>
                <Label htmlFor="cardholderName">Nombre del Titular *</Label>
                <Input
                  id="cardholderName"
                  value={cardData.cardholderName}
                  onChange={(e) => setCardData((prev) => ({ ...prev, cardholderName: e.target.value }))}
                  placeholder="Como aparece en la tarjeta"
                  required
                />
              </div>

              <div>
                <Label htmlFor="cardNumber">Número de Tarjeta *</Label>
                <Input
                  id="cardNumber"
                  value={cardData.cardNumber}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, "").replace(/(\d{4})(?=\d)/g, "$1 ")
                    if (value.length <= 19) {
                      setCardData((prev) => ({ ...prev, cardNumber: value }))
                    }
                  }}
                  placeholder="1234 5678 9012 3456"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="expiryDate">Fecha de Vencimiento *</Label>
                  <Input
                    id="expiryDate"
                    value={cardData.expiryDate}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, "").replace(/(\d{2})(?=\d)/, "$1/")
                      if (value.length <= 5) {
                        setCardData((prev) => ({ ...prev, expiryDate: value }))
                      }
                    }}
                    placeholder="MM/AA"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="cvv">CVV *</Label>
                  <Input
                    id="cvv"
                    value={cardData.cvv}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, "")
                      if (value.length <= 4) {
                        setCardData((prev) => ({ ...prev, cvv: value }))
                      }
                    }}
                    placeholder="123"
                    required
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-semibold text-blue-900 mb-2">Datos para Transferencia</h4>
                <div className="text-sm text-blue-800 space-y-1">
                  <p>
                    <strong>Banco:</strong> Banco Power Gym
                  </p>
                  <p>
                    <strong>Cuenta:</strong> 1234-5678-9012-3456
                  </p>
                  <p>
                    <strong>Titular:</strong> Power Gym S.A.
                  </p>
                  <p>
                    <strong>Monto:</strong> ${amount.toFixed(2)}
                  </p>
                </div>
              </div>

              <div>
                <Label htmlFor="accountHolder">Titular de la Cuenta *</Label>
                <Input
                  id="accountHolder"
                  value={transferData.accountHolder}
                  onChange={(e) => setTransferData((prev) => ({ ...prev, accountHolder: e.target.value }))}
                  placeholder="Nombre del titular que realiza la transferencia"
                  required
                />
              </div>

              <div>
                <Label htmlFor="bankAccount">Banco de Origen *</Label>
                <Select
                  value={transferData.bankAccount}
                  onValueChange={(value) => setTransferData((prev) => ({ ...prev, bankAccount: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona tu banco" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="banco_nacional">Banco Nacional</SelectItem>
                    <SelectItem value="banco_popular">Banco Popular</SelectItem>
                    <SelectItem value="bac_credomatic">BAC Credomatic</SelectItem>
                    <SelectItem value="banco_costa_rica">Banco de Costa Rica</SelectItem>
                    <SelectItem value="otro">Otro</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="transferReference">Referencia de Transferencia *</Label>
                <Input
                  id="transferReference"
                  value={transferData.transferReference}
                  onChange={(e) => setTransferData((prev) => ({ ...prev, transferReference: e.target.value }))}
                  placeholder="Número de referencia o comprobante"
                  required
                />
              </div>
            </div>
          )}

          {error && <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-md">{error}</div>}

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Lock className="h-4 w-4" />
            <span>Tu información está protegida con encriptación SSL</span>
          </div>

          <Button type="submit" disabled={isLoading} className="w-full h-12">
            {isLoading ? "Procesando Pago..." : `Pagar $${amount.toFixed(2)}`}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
