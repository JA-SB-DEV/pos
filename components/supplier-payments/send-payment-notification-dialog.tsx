"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { MessageCircle, Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { sendWhatsAppMessage, formatPhoneForWhatsApp } from "@/lib/whatsapp"

interface SendPaymentNotificationDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  paymentNumber: string
  amount: number
  supplierPhone?: string
  supplierName: string
}

export function SendPaymentNotificationDialog({
  open,
  onOpenChange,
  paymentNumber,
  amount,
  supplierPhone,
  supplierName,
}: SendPaymentNotificationDialogProps) {
  const [loading, setLoading] = useState(false)
  const [phone, setPhone] = useState(supplierPhone || "")
  const [message, setMessage] = useState(
    `Hola ${supplierName},\n\nTe informamos que hemos registrado el pago ${paymentNumber} por un monto de ${new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP" }).format(amount)}.\n\nGracias por tu servicio.`,
  )
  const { toast } = useToast()

  const handleSend = async () => {
    if (!phone) {
      toast({
        title: "Error",
        description: "Por favor ingresa un número de teléfono",
        variant: "destructive",
      })
      return
    }

    setLoading(true)
    try {
      const formattedPhone = formatPhoneForWhatsApp(phone)

      await sendWhatsAppMessage({
        to: formattedPhone,
        message: message,
        type: "text",
      })

      toast({
        title: "Mensaje enviado",
        description: `La notificación de pago fue enviada por WhatsApp a ${phone}`,
      })
      onOpenChange(false)
    } catch (error: any) {
      console.error("[v0] Error sending WhatsApp:", error)
      toast({
        title: "Error",
        description: error.message || "No se pudo enviar el mensaje de WhatsApp",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Notificar Pago por WhatsApp</DialogTitle>
          <DialogDescription>Envía una notificación del pago {paymentNumber} al proveedor</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="phone">Número de teléfono</Label>
            <Input
              id="phone"
              type="tel"
              placeholder="3001234567"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Incluye el código de país si no es Colombia (ej: 573001234567)
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="message">Mensaje</Label>
            <Textarea
              id="message"
              placeholder="Escribe tu mensaje..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={6}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
            Cancelar
          </Button>
          <Button onClick={handleSend} disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            <MessageCircle className="mr-2 h-4 w-4" />
            Enviar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
