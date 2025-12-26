"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import {
  Clock,
  Send,
  Paperclip,
  CheckCircle,
  XCircle,
  AlertTriangle,
  User,
  Calendar,
  MessageSquare,
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"
import { format } from "date-fns"
import { es } from "date-fns/locale"

interface TicketDetailDialogProps {
  ticket: any
  open: boolean
  onOpenChange: (open: boolean) => void
  onUpdate: () => void
}

export function TicketDetailDialog({ ticket, open, onOpenChange, onUpdate }: TicketDetailDialogProps) {
  const [newMessage, setNewMessage] = useState("")
  const [newStatus, setNewStatus] = useState(ticket?.status || "open")
  const [sending, setSending] = useState(false)
  const [messages, setMessages] = useState<any[]>([])
  const supabase = createClient()

  const loadMessages = async () => {
    if (!ticket?.id) return
    const { data } = await supabase
      .from("customer_support_messages")
      .select("*")
      .eq("ticket_id", ticket.id)
      .order("created_at", { ascending: true })
    setMessages(data || [])
  }

  const handleSendMessage = async () => {
    if (!newMessage.trim()) return
    setSending(true)
    try {
      const { error } = await supabase.from("customer_support_messages").insert({
        ticket_id: ticket.id,
        message: newMessage,
        is_from_customer: false,
      })
      if (error) throw error
      setNewMessage("")
      loadMessages()
      toast.success("Mensaje enviado")
    } catch (error) {
      toast.error("Error al enviar mensaje")
    } finally {
      setSending(false)
    }
  }

  const handleStatusChange = async (status: string) => {
    try {
      const updates: any = { status }
      if (status === "resolved") {
        updates.resolved_at = new Date().toISOString()
      }
      const { error } = await supabase.from("customer_support_tickets").update(updates).eq("id", ticket.id)
      if (error) throw error
      setNewStatus(status)
      onUpdate()
      toast.success("Estado actualizado")
    } catch (error) {
      toast.error("Error al actualizar estado")
    }
  }

  const getPriorityBadge = (priority: string) => {
    const colors: Record<string, string> = {
      critical: "bg-red-500",
      high: "bg-orange-500",
      medium: "bg-yellow-500",
      low: "bg-green-500",
    }
    const labels: Record<string, string> = {
      critical: "Crítica",
      high: "Alta",
      medium: "Media",
      low: "Baja",
    }
    return <Badge className={`${colors[priority]} text-white`}>{labels[priority]}</Badge>
  }

  const getStatusBadge = (status: string) => {
    const config: Record<string, { color: string; label: string; icon: any }> = {
      open: { color: "bg-blue-500", label: "Abierto", icon: AlertTriangle },
      in_progress: { color: "bg-yellow-500", label: "En Proceso", icon: Clock },
      waiting: { color: "bg-purple-500", label: "Esperando", icon: Clock },
      resolved: { color: "bg-green-500", label: "Resuelto", icon: CheckCircle },
      closed: { color: "bg-gray-500", label: "Cerrado", icon: XCircle },
    }
    const { color, label, icon: Icon } = config[status] || config.open
    return (
      <Badge className={`${color} text-white flex items-center gap-1`}>
        <Icon className="h-3 w-3" />
        {label}
      </Badge>
    )
  }

  if (!ticket) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <div>
              <DialogTitle className="text-xl">Ticket #{ticket.ticket_number}</DialogTitle>
              <p className="text-muted-foreground mt-1">{ticket.subject}</p>
            </div>
            <div className="flex items-center gap-2">
              {getPriorityBadge(ticket.priority)}
              {getStatusBadge(newStatus)}
            </div>
          </div>
        </DialogHeader>

        <div className="grid grid-cols-3 gap-6 flex-1 overflow-hidden">
          {/* Panel principal - Conversación */}
          <div className="col-span-2 flex flex-col">
            <div className="bg-muted/50 rounded-lg p-4 mb-4">
              <p className="text-sm">{ticket.description}</p>
              <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {format(new Date(ticket.created_at), "PPp", { locale: es })}
                </span>
              </div>
            </div>

            <ScrollArea className="flex-1 pr-4">
              <div className="space-y-4">
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex gap-3 ${msg.is_from_customer ? "" : "flex-row-reverse"}`}>
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className={msg.is_from_customer ? "bg-blue-500" : "bg-green-500"}>
                        {msg.is_from_customer ? "C" : "S"}
                      </AvatarFallback>
                    </Avatar>
                    <div
                      className={`max-w-[80%] rounded-lg p-3 ${
                        msg.is_from_customer ? "bg-muted" : "bg-primary text-primary-foreground"
                      }`}
                    >
                      <p className="text-sm">{msg.message}</p>
                      <span className="text-xs opacity-70 mt-1 block">
                        {format(new Date(msg.created_at), "HH:mm", { locale: es })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>

            <div className="mt-4 flex gap-2">
              <Textarea
                placeholder="Escribe una respuesta..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                className="flex-1 resize-none"
                rows={2}
              />
              <div className="flex flex-col gap-2">
                <Button variant="outline" size="icon">
                  <Paperclip className="h-4 w-4" />
                </Button>
                <Button onClick={handleSendMessage} disabled={sending || !newMessage.trim()}>
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Panel lateral - Información */}
          <div className="border-l pl-6 space-y-6">
            <div>
              <label className="text-sm font-medium mb-2 block">Estado</label>
              <Select value={newStatus} onValueChange={handleStatusChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="open">Abierto</SelectItem>
                  <SelectItem value="in_progress">En Proceso</SelectItem>
                  <SelectItem value="waiting">Esperando Cliente</SelectItem>
                  <SelectItem value="resolved">Resuelto</SelectItem>
                  <SelectItem value="closed">Cerrado</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Separator />

            <div className="space-y-3">
              <h4 className="text-sm font-medium">Información del Cliente</h4>
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarFallback>{ticket.customers?.company_name?.charAt(0) || "C"}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium text-sm">{ticket.customers?.company_name}</p>
                  <p className="text-xs text-muted-foreground">{ticket.customers?.email}</p>
                </div>
              </div>
            </div>

            <Separator />

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tipo</span>
                <span>{ticket.type || "General"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Canal</span>
                <span className="capitalize">{ticket.channel || "Web"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Creado</span>
                <span>{format(new Date(ticket.created_at), "dd/MM/yy HH:mm")}</span>
              </div>
              {ticket.resolved_at && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Resuelto</span>
                  <span>{format(new Date(ticket.resolved_at), "dd/MM/yy HH:mm")}</span>
                </div>
              )}
            </div>

            <Separator />

            <div className="space-y-2">
              <Button variant="outline" className="w-full justify-start bg-transparent" size="sm">
                <User className="h-4 w-4 mr-2" />
                Asignar Agente
              </Button>
              <Button variant="outline" className="w-full justify-start bg-transparent" size="sm">
                <MessageSquare className="h-4 w-4 mr-2" />
                Ver Historial
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
