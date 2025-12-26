"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createBrowserClient } from "@supabase/ssr"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Send, Users, Mail, Eye, Loader2, FileText, Sparkles } from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface Customer {
  id: string
  customer_code: string
  company_name: string | null
  contact_name: string | null
  email: string
  customer_type: string
  city: string | null
}

interface Template {
  id: string
  name: string
  subject: string
  body: string
  category: string
}

export default function NewCampaignPage() {
  const router = useRouter()
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  const [name, setName] = useState("")
  const [subject, setSubject] = useState("")
  const [body, setBody] = useState("")
  const [customers, setCustomers] = useState<Customer[]>([])
  const [selectedCustomers, setSelectedCustomers] = useState<string[]>([])
  const [customerTypeFilter, setCustomerTypeFilter] = useState("all")
  const [templates, setTemplates] = useState<Template[]>([])
  const [sending, setSending] = useState(false)
  const [saving, setSaving] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [templatesOpen, setTemplatesOpen] = useState(false)
  const [search, setSearch] = useState("")

  useEffect(() => {
    loadCustomers()
    loadTemplates()
  }, [])

  async function loadCustomers() {
    const { data } = await supabase
      .from("customers")
      .select("id, customer_code, company_name, contact_name, email, customer_type, city")
      .eq("status", "active")
      .not("email", "is", null)
      .order("company_name")

    if (data) {
      setCustomers(data.filter((c) => c.email && c.email.includes("@")))
    }
  }

  async function loadTemplates() {
    const { data } = await supabase.from("crm_email_templates").select("*").eq("is_active", true).order("name")

    if (data) setTemplates(data)
  }

  const filteredCustomers = customers.filter((c) => {
    const matchesType = customerTypeFilter === "all" || c.customer_type === customerTypeFilter
    const matchesSearch =
      search === "" ||
      c.company_name?.toLowerCase().includes(search.toLowerCase()) ||
      c.contact_name?.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase())
    const isSelected = selectedCustomers.includes(c.id)
    return matchesType && matchesSearch && isSelected
  })

  const displayCustomers = customers.filter((c) => {
    const matchesType = customerTypeFilter === "all" || c.customer_type === customerTypeFilter
    const matchesSearch =
      search === "" ||
      c.company_name?.toLowerCase().includes(search.toLowerCase()) ||
      c.contact_name?.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase())
    return matchesType && matchesSearch
  })

  function toggleCustomer(id: string) {
    setSelectedCustomers((prev) => (prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]))
  }

  function selectAll() {
    const ids = displayCustomers.map((c) => c.id)
    setSelectedCustomers((prev) => {
      const newSelected = new Set(prev)
      ids.forEach((id) => newSelected.add(id))
      return Array.from(newSelected)
    })
  }

  function deselectAll() {
    const ids = displayCustomers.map((c) => c.id)
    setSelectedCustomers((prev) => prev.filter((id) => !ids.includes(id)))
  }

  function applyTemplate(template: Template) {
    setSubject(template.subject)
    setBody(template.body)
    setTemplatesOpen(false)
    toast.success("Plantilla aplicada")
  }

  async function handleSaveDraft() {
    if (!name) {
      toast.error("Por favor ingresa un nombre para la campaña")
      return
    }

    setSaving(true)
    try {
      const campaignNumber = `CAMP-${Date.now().toString().slice(-8)}`

      const { error } = await supabase.from("crm_campaigns").insert({
        campaign_number: campaignNumber,
        name,
        subject,
        body_content: body,
        status: "draft", // Usar 'draft' que es un valor válido según el constraint
        campaign_type: "email",
        sent_count: 0,
        open_count: 0,
        click_count: 0,
      })

      if (error) throw error

      toast.success("Campaña guardada como borrador")
      router.push("/dashboard/crm/campaigns")
    } catch (error: any) {
      console.error("Error saving campaign:", error)
      toast.error(error.message || "Error al guardar la campaña")
    } finally {
      setSaving(false)
    }
  }

  async function handleSend() {
    if (!name || !subject || !body) {
      toast.error("Por favor completa todos los campos")
      return
    }

    const recipientCustomers = customers.filter((c) => selectedCustomers.includes(c.id))

    if (recipientCustomers.length === 0) {
      toast.error("No hay destinatarios seleccionados")
      return
    }

    setSending(true)
    try {
      // Primero crear la campaña en la base de datos
      const campaignNumber = `CAMP-${Date.now().toString().slice(-8)}`

      const { data: campaign, error: campaignError } = await supabase
        .from("crm_campaigns")
        .insert({
          campaign_number: campaignNumber,
          name,
          subject,
          body_content: body,
          status: "active", // 'active' es válido según el constraint
          campaign_type: "email",
          sent_count: recipientCustomers.length,
          open_count: 0,
          click_count: 0,
        })
        .select()
        .single()

      if (campaignError) throw campaignError

      // Agregar participantes
      const participants = recipientCustomers.map((c) => ({
        campaign_id: campaign.id,
        customer_id: c.id,
        status: "sent",
        sent_at: new Date().toISOString(),
      }))

      await supabase.from("crm_campaign_participants").insert(participants)

      // Enviar emails via API
      const response = await fetch("/api/crm/campaigns/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          campaignId: campaign.id,
          name,
          subject,
          body,
          recipients: recipientCustomers.map((c) => ({
            email: c.email,
            id: c.id,
            name: c.company_name || c.contact_name || "Cliente",
          })),
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        // Actualizar estado a completado incluso si falló el envío de emails
        await supabase.from("crm_campaigns").update({ status: "completed" }).eq("id", campaign.id)

        throw new Error(result.error || "Error al enviar emails")
      }

      // Marcar como completada
      await supabase.from("crm_campaigns").update({ status: "completed" }).eq("id", campaign.id)

      toast.success(`Campaña enviada a ${recipientCustomers.length} destinatarios`)
      router.push("/dashboard/crm/campaigns")
    } catch (error: any) {
      console.error("Error sending campaign:", error)
      toast.error(error.message || "Error al enviar la campaña")
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/crm/campaigns">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">Nueva Campaña</h1>
          <p className="text-muted-foreground">Crea y envía una campaña de email marketing</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Contenido de la campaña */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="h-5 w-5" />
                Contenido del Email
              </CardTitle>
              <CardDescription>Configura el contenido de tu campaña</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Nombre de la Campaña *</Label>
                <Input
                  placeholder="Ej: Promoción Black Friday 2024"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Asunto del Email *</Label>
                  <Button variant="outline" size="sm" onClick={() => setTemplatesOpen(true)}>
                    <FileText className="h-4 w-4 mr-2" />
                    Usar Plantilla
                  </Button>
                </div>
                <Input
                  placeholder="Ej: 🔥 ¡Ofertas imperdibles solo por hoy!"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label>Cuerpo del Email *</Label>
                <Textarea
                  placeholder="Escribe el contenido de tu email... Puedes usar {nombre} para personalizar."
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  rows={12}
                  className="font-mono text-sm"
                />
                <p className="text-xs text-muted-foreground">
                  Variables disponibles: {"{nombre}"} - Nombre del cliente
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Destinatarios */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Destinatarios
              </CardTitle>
              <CardDescription>
                {selectedCustomers.length} de {customers.length} seleccionados
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input placeholder="Buscar clientes..." value={search} onChange={(e) => setSearch(e.target.value)} />

              <Select value={customerTypeFilter} onValueChange={setCustomerTypeFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Filtrar por tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los tipos</SelectItem>
                  <SelectItem value="corporate">Jurídico</SelectItem>
                  <SelectItem value="individual">Natural</SelectItem>
                </SelectContent>
              </Select>

              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={selectAll} className="flex-1 bg-transparent">
                  Seleccionar todos
                </Button>
                <Button variant="outline" size="sm" onClick={deselectAll} className="flex-1 bg-transparent">
                  Deseleccionar
                </Button>
              </div>

              <div className="max-h-64 overflow-y-auto space-y-2 border rounded-lg p-2">
                {displayCustomers.map((customer) => (
                  <div
                    key={customer.id}
                    className="flex items-center gap-2 p-2 hover:bg-muted rounded-lg cursor-pointer"
                    onClick={() => toggleCustomer(customer.id)}
                  >
                    <Checkbox checked={selectedCustomers.includes(customer.id)} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{customer.company_name || customer.contact_name}</p>
                      <p className="text-xs text-muted-foreground truncate">{customer.email}</p>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {customer.customer_type === "corporate" ? "Jurídico" : "Natural"}
                    </Badge>
                  </div>
                ))}
                {displayCustomers.length === 0 && (
                  <p className="text-center text-muted-foreground py-4 text-sm">No se encontraron clientes</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Acciones */}
          <Card>
            <CardContent className="pt-6 space-y-3">
              <Button
                variant="outline"
                className="w-full bg-transparent"
                onClick={() => setPreviewOpen(true)}
                disabled={!subject && !body}
              >
                <Eye className="h-4 w-4 mr-2" />
                Vista Previa
              </Button>

              <Button
                variant="outline"
                className="w-full bg-transparent"
                onClick={handleSaveDraft}
                disabled={saving || !name}
              >
                {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <FileText className="h-4 w-4 mr-2" />}
                Guardar Borrador
              </Button>

              <Button
                className="w-full"
                onClick={handleSend}
                disabled={sending || selectedCustomers.length === 0 || !name || !subject || !body}
              >
                {sending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Send className="h-4 w-4 mr-2" />}
                Enviar Campaña ({selectedCustomers.length})
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Dialog de Vista Previa */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Vista Previa del Email</DialogTitle>
            <DialogDescription>Así verán los destinatarios tu email</DialogDescription>
          </DialogHeader>
          <div className="border rounded-lg p-6 bg-white">
            <div className="border-b pb-4 mb-4">
              <p className="text-sm text-muted-foreground">Asunto:</p>
              <p className="font-semibold">{subject || "(Sin asunto)"}</p>
            </div>
            <div className="whitespace-pre-wrap text-sm">
              {body?.replace("{nombre}", "Juan Pérez") || "(Sin contenido)"}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPreviewOpen(false)}>
              Cerrar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog de Plantillas */}
      <Dialog open={templatesOpen} onOpenChange={setTemplatesOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5" />
              Plantillas de Email
            </DialogTitle>
            <DialogDescription>Selecciona una plantilla para tu campaña</DialogDescription>
          </DialogHeader>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {templates.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No hay plantillas disponibles</p>
            ) : (
              templates.map((template) => (
                <div
                  key={template.id}
                  className="p-4 border rounded-lg hover:bg-muted cursor-pointer transition-colors"
                  onClick={() => applyTemplate(template)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium">{template.name}</h4>
                    <Badge variant="outline">{template.category}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2">{template.subject}</p>
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
