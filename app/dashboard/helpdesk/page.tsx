"use client"

import { useState, useEffect } from "react"
import { createBrowserClient } from "@supabase/ssr"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useToast } from "@/hooks/use-toast"
import {
  Plus,
  TicketIcon,
  MessageSquare,
  Clock,
  CheckCircle2,
  AlertCircle,
  Search,
  Send,
  User,
  Building2,
  Mail,
} from "lucide-react"
import { format, formatDistanceToNow } from "date-fns"
import { es } from "date-fns/locale"
import { ModuleHelpButton } from "@/components/ui/module-help-button"

type TicketType = {
  id: string
  ticket_number: string
  subject: string
  category: string
  priority: string
  status: string
  customer_id: string
  customer?: {
    company_name: string
    contact_name: string
    email: string
    phone: string
  }
  assigned_to: string
  assignee?: {
    full_name: string
  }
  created_at: string
  updated_at: string
  first_response_at: string | null
  resolved_at: string | null
  closed_at: string | null
}

type Message = {
  id: string
  ticket_id: string
  message: string
  sender_type: string
  sender_id: string
  is_internal: boolean
  created_at: string
  sender?: {
    full_name?: string
    company_name?: string
  }
}

const priorities = [
  { value: "low", label: "Baja", color: "bg-slate-500" },
  { value: "medium", label: "Media", color: "bg-yellow-500" },
  { value: "high", label: "Alta", color: "bg-orange-500" },
  { value: "urgent", label: "Urgente", color: "bg-red-500" },
]

const statuses = [
  { value: "open", label: "Abierto", color: "bg-blue-500" },
  { value: "in_progress", label: "En Progreso", color: "bg-yellow-500" },
  { value: "waiting", label: "Esperando", color: "bg-purple-500" },
  { value: "resolved", label: "Resuelto", color: "bg-green-500" },
  { value: "closed", label: "Cerrado", color: "bg-slate-500" },
]

const categories = [
  "Soporte Técnico",
  "Facturación",
  "Ventas",
  "Devoluciones",
  "Garantía",
  "Consulta General",
  "Queja",
  "Sugerencia",
]

export default function HelpdeskPage() {
  const [tickets, setTickets] = useState<TicketType[]>([])
  const [customers, setCustomers] = useState<any[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedTicket, setSelectedTicket] = useState<TicketType | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [isInternalNote, setIsInternalNote] = useState(false)
  const [isNewTicketOpen, setIsNewTicketOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [filterPriority, setFilterPriority] = useState("all")
  const [creatingTicket, setCreatingTicket] = useState(false)
  const { toast } = useToast()

  const [newTicket, setNewTicket] = useState({
    customer_id: "",
    subject: "",
    category: "Soporte Técnico",
    priority: "medium",
    description: "",
  })

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    if (selectedTicket) {
      loadMessages(selectedTicket.id)
    }
  }, [selectedTicket])

  async function loadData() {
    setLoading(true)
    try {
      const [ticketsRes, customersRes, usersRes] = await Promise.all([
        supabase
          .from("customer_support_tickets")
          .select("*, customer:customers(company_name, contact_name, email, phone), assignee:profiles(full_name)")
          .order("created_at", { ascending: false }),
        supabase.from("customers").select("id, company_name, contact_name, email").eq("status", "active"),
        supabase.from("profiles").select("id, full_name, email"),
      ])

      if (ticketsRes.data) setTickets(ticketsRes.data)
      if (customersRes.data) setCustomers(customersRes.data)
      if (usersRes.data) setUsers(usersRes.data)
    } catch (error) {
      console.error("Error loading data:", error)
    } finally {
      setLoading(false)
    }
  }

  async function loadMessages(ticketId: string) {
    const { data } = await supabase
      .from("customer_support_messages")
      .select("*")
      .eq("ticket_id", ticketId)
      .order("created_at", { ascending: true })

    if (data) setMessages(data)
  }

  async function handleCreateTicket() {
    // Validate required fields
    if (!newTicket.customer_id) {
      toast({ title: "Error", description: "Debes seleccionar un cliente", variant: "destructive" })
      return
    }
    if (!newTicket.subject.trim()) {
      toast({ title: "Error", description: "El asunto es requerido", variant: "destructive" })
      return
    }

    setCreatingTicket(true)

    try {
      // Check for active session
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession()

      if (sessionError) {
        console.error("[v0] Session error:", sessionError)
        toast({ title: "Error de sesión", description: "Por favor, inicia sesión nuevamente", variant: "destructive" })
        return
      }

      if (!sessionData.session) {
        toast({
          title: "Error",
          description: "No hay sesión activa. Por favor, inicia sesión.",
          variant: "destructive",
        })
        return
      }

      const ticketNumber = `TKT-${Date.now().toString().slice(-8)}`

      console.log("[v0] Creating ticket with data:", {
        ticket_number: ticketNumber,
        customer_id: newTicket.customer_id,
        subject: newTicket.subject,
        category: newTicket.category,
        priority: newTicket.priority,
      })

      const { data: ticket, error } = await supabase
        .from("customer_support_tickets")
        .insert({
          ticket_number: ticketNumber,
          customer_id: newTicket.customer_id,
          subject: newTicket.subject,
          category: newTicket.category,
          priority: newTicket.priority,
          status: "open",
        })
        .select()
        .single()

      if (error) {
        console.error("[v0] Error creating ticket - Full error:", JSON.stringify(error, null, 2))
        console.error("[v0] Error message:", error.message)
        console.error("[v0] Error code:", error.code)
        console.error("[v0] Error details:", error.details)
        console.error("[v0] Error hint:", error.hint)

        if (error.code === "42501") {
          toast({
            title: "Error de permisos",
            description: "No tienes permisos para crear tickets",
            variant: "destructive",
          })
        } else if (error.code === "23503") {
          toast({ title: "Error", description: "El cliente seleccionado no existe", variant: "destructive" })
        } else {
          toast({ title: "Error", description: error.message || "Error al crear el ticket", variant: "destructive" })
        }
        return
      }

      console.log("[v0] Ticket created successfully:", ticket)

      // Add initial message if description provided
      if (newTicket.description && ticket) {
        const { error: messageError } = await supabase.from("customer_support_messages").insert({
          ticket_id: ticket.id,
          message: newTicket.description,
          sender_type: "customer",
          sender_id: newTicket.customer_id,
          is_internal: false,
        })

        if (messageError) {
          console.error("[v0] Error adding initial message:", messageError)
          // Don't fail the whole operation, ticket was created
        }
      }

      toast({ title: "Ticket creado", description: `Ticket ${ticketNumber} creado exitosamente` })
      setIsNewTicketOpen(false)
      setNewTicket({
        customer_id: "",
        subject: "",
        category: "Soporte Técnico",
        priority: "medium",
        description: "",
      })
      loadData()
    } catch (error: any) {
      console.error("[v0] Unexpected error creating ticket:", error)
      toast({
        title: "Error",
        description: error.message || "Error inesperado al crear el ticket",
        variant: "destructive",
      })
    } finally {
      setCreatingTicket(false)
    }
  }

  async function handleSendMessage() {
    if (!newMessage.trim() || !selectedTicket) return

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      await supabase.from("customer_support_messages").insert({
        ticket_id: selectedTicket.id,
        message: newMessage,
        sender_type: "agent",
        sender_id: user?.id,
        is_internal: isInternalNote,
      })

      // Update first response time if this is the first agent response
      if (!selectedTicket.first_response_at) {
        await supabase
          .from("customer_support_tickets")
          .update({ first_response_at: new Date().toISOString() })
          .eq("id", selectedTicket.id)
      }

      setNewMessage("")
      setIsInternalNote(false)
      loadMessages(selectedTicket.id)
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" })
    }
  }

  async function handleUpdateTicketStatus(ticketId: string, status: string) {
    try {
      const updates: any = { status }
      if (status === "resolved") updates.resolved_at = new Date().toISOString()
      if (status === "closed") updates.closed_at = new Date().toISOString()

      await supabase.from("customer_support_tickets").update(updates).eq("id", ticketId)

      toast({ title: "Estado actualizado" })
      loadData()
      if (selectedTicket?.id === ticketId) {
        setSelectedTicket({ ...selectedTicket, status, ...updates })
      }
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" })
    }
  }

  async function handleAssignTicket(ticketId: string, userId: string) {
    try {
      await supabase
        .from("customer_support_tickets")
        .update({ assigned_to: userId, status: "in_progress" })
        .eq("id", ticketId)

      toast({ title: "Ticket asignado" })
      loadData()
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" })
    }
  }

  // Stats
  const stats = {
    open: tickets.filter((t) => t.status === "open").length,
    inProgress: tickets.filter((t) => t.status === "in_progress").length,
    resolved: tickets.filter((t) => t.status === "resolved").length,
    urgent: tickets.filter((t) => t.priority === "urgent" && t.status !== "closed").length,
  }

  // Filter tickets
  const filteredTickets = tickets.filter((t) => {
    const matchesSearch =
      t.ticket_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.customer?.company_name?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === "all" || t.status === filterStatus
    const matchesPriority = filterPriority === "all" || t.priority === filterPriority
    return matchesSearch && matchesStatus && matchesPriority
  })

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Centro de Soporte</h1>
          <p className="text-muted-foreground">Gestión de tickets y atención al cliente</p>
        </div>
        <div className="flex gap-2">
          <ModuleHelpButton moduleKey="helpdesk" />
          <Dialog open={isNewTicketOpen} onOpenChange={setIsNewTicketOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Nuevo Ticket
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Crear Nuevo Ticket</DialogTitle>
                <DialogDescription>Registra una nueva solicitud de soporte</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>
                    Cliente <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={newTicket.customer_id}
                    onValueChange={(v) => setNewTicket((prev) => ({ ...prev, customer_id: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar cliente" />
                    </SelectTrigger>
                    <SelectContent>
                      {customers.length === 0 ? (
                        <div className="p-2 text-sm text-muted-foreground text-center">No hay clientes disponibles</div>
                      ) : (
                        customers.map((customer) => (
                          <SelectItem key={customer.id} value={customer.id}>
                            {customer.company_name || customer.contact_name}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                  {customers.length === 0 && (
                    <p className="text-xs text-muted-foreground">
                      Debes crear al menos un cliente antes de crear tickets
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label>
                    Asunto <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    value={newTicket.subject}
                    onChange={(e) => setNewTicket((prev) => ({ ...prev, subject: e.target.value }))}
                    placeholder="Resumen del problema"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Categoría</Label>
                    <Select
                      value={newTicket.category}
                      onValueChange={(v) => setNewTicket((prev) => ({ ...prev, category: v }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((cat) => (
                          <SelectItem key={cat} value={cat}>
                            {cat}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Prioridad</Label>
                    <Select
                      value={newTicket.priority}
                      onValueChange={(v) => setNewTicket((prev) => ({ ...prev, priority: v }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {priorities.map((p) => (
                          <SelectItem key={p.value} value={p.value}>
                            {p.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Descripción</Label>
                  <Textarea
                    value={newTicket.description}
                    onChange={(e) => setNewTicket((prev) => ({ ...prev, description: e.target.value }))}
                    placeholder="Descripción detallada del problema..."
                    rows={4}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsNewTicketOpen(false)}>
                  Cancelar
                </Button>
                <Button
                  onClick={handleCreateTicket}
                  disabled={creatingTicket || !newTicket.customer_id || !newTicket.subject.trim()}
                >
                  {creatingTicket ? "Creando..." : "Crear Ticket"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setFilterStatus("open")}>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                <TicketIcon className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Abiertos</p>
                <p className="text-2xl font-bold">{stats.open}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card
          className="cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => setFilterStatus("in_progress")}
        >
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-yellow-100 dark:bg-yellow-900/30">
                <Clock className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">En Progreso</p>
                <p className="text-2xl font-bold">{stats.inProgress}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setFilterStatus("resolved")}>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Resueltos</p>
                <p className="text-2xl font-bold">{stats.resolved}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setFilterPriority("urgent")}>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-red-100 dark:bg-red-900/30">
                <AlertCircle className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Urgentes</p>
                <p className="text-2xl font-bold">{stats.urgent}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tickets List */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <CardTitle>Tickets</CardTitle>
                <div className="flex gap-2 w-full sm:w-auto">
                  <div className="relative flex-1 sm:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Buscar tickets..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                  <Select value={filterStatus} onValueChange={setFilterStatus}>
                    <SelectTrigger className="w-[130px]">
                      <SelectValue placeholder="Estado" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos</SelectItem>
                      {statuses.map((s) => (
                        <SelectItem key={s.value} value={s.value}>
                          {s.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px]">
                <div className="space-y-2">
                  {loading ? (
                    <p className="text-center py-8 text-muted-foreground">Cargando tickets...</p>
                  ) : filteredTickets.length === 0 ? (
                    <p className="text-center py-8 text-muted-foreground">No hay tickets</p>
                  ) : (
                    filteredTickets.map((ticket) => {
                      const priorityInfo = priorities.find((p) => p.value === ticket.priority)
                      const statusInfo = statuses.find((s) => s.value === ticket.status)
                      return (
                        <div
                          key={ticket.id}
                          onClick={() => setSelectedTicket(ticket)}
                          className={`p-4 rounded-lg border cursor-pointer transition-all hover:shadow-md ${
                            selectedTicket?.id === ticket.id ? "border-primary bg-primary/5" : "hover:border-primary/50"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-mono text-xs text-muted-foreground">{ticket.ticket_number}</span>
                                <Badge variant="outline" className={`${priorityInfo?.color} text-white text-xs`}>
                                  {priorityInfo?.label}
                                </Badge>
                                <Badge variant="outline" className={`${statusInfo?.color} text-white text-xs`}>
                                  {statusInfo?.label}
                                </Badge>
                              </div>
                              <h4 className="font-medium truncate">{ticket.subject}</h4>
                              <p className="text-sm text-muted-foreground">
                                {ticket.customer?.company_name} · {ticket.category}
                              </p>
                            </div>
                            <span className="text-xs text-muted-foreground whitespace-nowrap">
                              {formatDistanceToNow(new Date(ticket.created_at), { addSuffix: true, locale: es })}
                            </span>
                          </div>
                        </div>
                      )
                    })
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        {/* Ticket Details */}
        <div>
          {selectedTicket ? (
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{selectedTicket.subject}</CardTitle>
                    <CardDescription>{selectedTicket.ticket_number}</CardDescription>
                  </div>
                  <Select
                    value={selectedTicket.status}
                    onValueChange={(v) => handleUpdateTicketStatus(selectedTicket.id, v)}
                  >
                    <SelectTrigger className="w-[130px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {statuses.map((s) => (
                        <SelectItem key={s.value} value={s.value}>
                          {s.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Customer Info */}
                <div className="p-3 rounded-lg bg-muted/50 space-y-2">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">{selectedTicket.customer?.company_name}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <User className="h-3 w-3" />
                    <span>{selectedTicket.customer?.contact_name}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Mail className="h-3 w-3" />
                    <span>{selectedTicket.customer?.email}</span>
                  </div>
                </div>

                {/* Assign */}
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Asignado a</Label>
                  <Select
                    value={selectedTicket.assigned_to || ""}
                    onValueChange={(v) => handleAssignTicket(selectedTicket.id, v)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sin asignar" />
                    </SelectTrigger>
                    <SelectContent>
                      {users.map((user) => (
                        <SelectItem key={user.id} value={user.id}>
                          {user.full_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Messages */}
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Conversación</Label>
                  <ScrollArea className="h-[200px] border rounded-lg p-3">
                    <div className="space-y-3">
                      {messages.map((msg) => (
                        <div
                          key={msg.id}
                          className={`flex gap-2 ${msg.sender_type === "agent" ? "flex-row-reverse" : ""}`}
                        >
                          <Avatar className="h-8 w-8">
                            <AvatarFallback
                              className={
                                msg.sender_type === "agent" ? "bg-primary text-primary-foreground" : "bg-muted"
                              }
                            >
                              {msg.sender_type === "agent" ? "A" : "C"}
                            </AvatarFallback>
                          </Avatar>
                          <div
                            className={`max-w-[80%] p-2 rounded-lg text-sm ${
                              msg.is_internal
                                ? "bg-yellow-100 dark:bg-yellow-900/30 border border-yellow-300"
                                : msg.sender_type === "agent"
                                  ? "bg-primary text-primary-foreground"
                                  : "bg-muted"
                            }`}
                          >
                            {msg.is_internal && (
                              <span className="text-xs font-medium text-yellow-700 dark:text-yellow-300 block mb-1">
                                Nota interna
                              </span>
                            )}
                            <p>{msg.message}</p>
                            <span className="text-xs opacity-70 mt-1 block">
                              {format(new Date(msg.created_at), "HH:mm")}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </div>

                {/* Reply */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="internal"
                      checked={isInternalNote}
                      onChange={(e) => setIsInternalNote(e.target.checked)}
                      className="rounded"
                    />
                    <Label htmlFor="internal" className="text-xs text-muted-foreground cursor-pointer">
                      Nota interna (no visible para el cliente)
                    </Label>
                  </div>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Escribe tu respuesta..."
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSendMessage()}
                    />
                    <Button onClick={handleSendMessage} size="icon">
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-8 text-center text-muted-foreground">
                <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Selecciona un ticket para ver los detalles</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
