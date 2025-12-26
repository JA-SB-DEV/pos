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
import { Mail, MessageCircle, Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { sendWhatsAppMessage, formatPhoneForWhatsApp } from "@/lib/whatsapp"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface SendInvoiceDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  invoiceId: string
  invoiceNumber: string
  customerEmail?: string
  customerPhone?: string
  customerName: string
}

export function SendInvoiceDialog({
  open,
  onOpenChange,
  invoiceId,
  invoiceNumber,
  customerEmail,
  customerPhone,
  customerName,
}: SendInvoiceDialogProps) {
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState(customerEmail || "")
  const [phone, setPhone] = useState(customerPhone || "")
  const [message, setMessage] = useState(
    `Hola ${customerName},\n\nTe enviamos la factura ${invoiceNumber}.\n\nGracias por tu preferencia.`,
  )
  const { toast } = useToast()

  const handleSendEmail = async () => {
    if (!email) {
      toast({
        title: "Error",
        description: "Por favor ingresa un correo electrónico",
        variant: "destructive",
      })
      return
    }

    setLoading(true)
    try {
      const response = await fetch("/api/send-invoice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invoiceId,
          to: email,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Error al enviar el correo")
      }

      toast({
        title: "Correo enviado",
        description: `La factura fue enviada a ${email}`,
      })
      onOpenChange(false)
    } catch (error: any) {
      console.error("[v0] Error sending email:", error)
      toast({
        title: "Error",
        description: error.message || "No se pudo enviar el correo",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSendWhatsApp = async () => {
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
        description: `La factura fue enviada por WhatsApp a ${phone}`,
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
          <DialogTitle>Enviar Factura {invoiceNumber}</DialogTitle>
          <DialogDescription>Envía la factura por correo electrónico o WhatsApp</DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="email" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="email">
              <Mail className="mr-2 h-4 w-4" />
              Correo
            </TabsTrigger>
            <TabsTrigger value="whatsapp">
              <MessageCircle className="mr-2 h-4 w-4" />
              WhatsApp
            </TabsTrigger>
          </TabsList>

          <TabsContent value="email" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Correo electrónico</Label>
              <Input
                id="email"
                type="email"
                placeholder="cliente@ejemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <DialogFooter>
              <Button onClick={handleSendEmail} disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Enviar por correo
              </Button>
            </DialogFooter>
          </TabsContent>

          <TabsContent value="whatsapp" className="space-y-4">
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
                rows={5}
              />
            </div>
            <DialogFooter>
              <Button onClick={handleSendWhatsApp} disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Enviar por WhatsApp
              </Button>
            </DialogFooter>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
