'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { createBrowserClient } from '@/lib/supabase/client'
import { Plus, Phone, Mail, MessageSquare, Calendar, User, Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { Clock } from 'lucide-react' // Import Clock icon

export default function InteractionsPage() {
  const [interactions, setInteractions] = useState<any[]>([])
  const [customers, setCustomers] = useState<any[]>([])
  const [opportunities, setOpportunities] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const { toast } = useToast()
  const supabase = createBrowserClient()

  const [formData, setFormData] = useState({
    customer_id: '',
    opportunity_id: '',
    interaction_type: 'call',
    interaction_date: new Date().toISOString().split('T')[0],
    duration_minutes: 30,
    notes: '',
    outcome: 'positive',
  })

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    setLoading(true)
    const { data: interactionsData } = await supabase
      .from('crm_interactions')
      .select(`
        *,
        customers (customer_code, company_name, contact_name),
        crm_opportunities (opportunity_number, title)
      `)
      .order('interaction_date', { ascending: false })

    const { data: customersData } = await supabase.from('customers').select('id, customer_code, company_name, contact_name')

    const { data: opportunitiesData } = await supabase.from('crm_opportunities').select('id, opportunity_number, title')

    if (interactionsData) setInteractions(interactionsData)
    if (customersData) setCustomers(customersData)
    if (opportunitiesData) setOpportunities(opportunitiesData)
    setLoading(false)
  }

  async function handleCreateInteraction() {
    setLoading(true)
    const {
      data: { user },
    } = await supabase.auth.getUser()

    const interactionData = {
      customer_id: formData.customer_id,
      opportunity_id: formData.opportunity_id || null,
      interaction_type: formData.interaction_type,
      interaction_date: formData.interaction_date,
      duration_minutes: formData.duration_minutes,
      notes: formData.notes,
      outcome: formData.outcome,
      created_by: user?.id,
    }

    const { error } = await supabase.from('crm_interactions').insert(interactionData)

    if (error) {
      toast({
        title: 'Error',
        description: 'No se pudo crear la interacción',
        variant: 'destructive',
      })
    } else {
      toast({
        title: 'Éxito',
        description: 'Interacción registrada correctamente',
      })
      setIsDialogOpen(false)
      setFormData({
        customer_id: '',
        opportunity_id: '',
        interaction_type: 'call',
        interaction_date: new Date().toISOString().split('T')[0],
        duration_minutes: 30,
        notes: '',
        outcome: 'positive',
      })
      loadData()
    }
    setLoading(false)
  }

  const filteredInteractions = interactions.filter(
    (interaction) =>
      interaction.customers?.company_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      interaction.notes?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getInteractionIcon = (type: string) => {
    switch (type) {
      case 'call':
        return <Phone className="h-4 w-4" />
      case 'email':
        return <Mail className="h-4 w-4" />
      case 'meeting':
        return <Calendar className="h-4 w-4" />
      default:
        return <MessageSquare className="h-4 w-4" />
    }
  }

  const getInteractionTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      call: 'Llamada',
      email: 'Email',
      meeting: 'Reunión',
      whatsapp: 'WhatsApp',
      visit: 'Visita',
      other: 'Otro',
    }
    return labels[type] || type
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Interacciones con Clientes</h1>
          <p className="text-muted-foreground">Gestiona todas las comunicaciones con tus clientes</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nueva Interacción
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Registrar Interacción</DialogTitle>
              <DialogDescription>Registra una nueva interacción con un cliente</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Cliente *</Label>
                  <Select value={formData.customer_id} onValueChange={(value) => setFormData({ ...formData, customer_id: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona un cliente" />
                    </SelectTrigger>
                    <SelectContent>
                      {customers.map((customer) => (
                        <SelectItem key={customer.id} value={customer.id}>
                          {customer.company_name || customer.contact_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Oportunidad (Opcional)</Label>
                  <Select
                    value={formData.opportunity_id}
                    onValueChange={(value) => setFormData({ ...formData, opportunity_id: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona una oportunidad" />
                    </SelectTrigger>
                    <SelectContent>
                      {opportunities.map((opp) => (
                        <SelectItem key={opp.id} value={opp.id}>
                          {opp.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Tipo de Interacción *</Label>
                  <Select
                    value={formData.interaction_type}
                    onValueChange={(value) => setFormData({ ...formData, interaction_type: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="call">Llamada</SelectItem>
                      <SelectItem value="email">Email</SelectItem>
                      <SelectItem value="meeting">Reunión</SelectItem>
                      <SelectItem value="whatsapp">WhatsApp</SelectItem>
                      <SelectItem value="visit">Visita</SelectItem>
                      <SelectItem value="other">Otro</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Fecha *</Label>
                  <Input
                    type="date"
                    value={formData.interaction_date}
                    onChange={(e) => setFormData({ ...formData, interaction_date: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Duración (minutos)</Label>
                  <Input
                    type="number"
                    value={formData.duration_minutes}
                    onChange={(e) => setFormData({ ...formData, duration_minutes: parseInt(e.target.value) })}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Resultado *</Label>
                  <Select value={formData.outcome} onValueChange={(value) => setFormData({ ...formData, outcome: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="positive">Positivo</SelectItem>
                      <SelectItem value="neutral">Neutral</SelectItem>
                      <SelectItem value="negative">Negativo</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Notas *</Label>
                <Textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Describe la interacción..."
                  rows={4}
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button onClick={handleCreateInteraction} disabled={loading || !formData.customer_id || !formData.notes}>
                  Guardar Interacción
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar interacciones..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredInteractions.map((interaction) => (
              <Card key={interaction.id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="p-2 rounded-lg bg-primary/10">{getInteractionIcon(interaction.interaction_type)}</div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-semibold">{interaction.customers?.company_name || interaction.customers?.contact_name}</p>
                          <Badge variant="outline">{getInteractionTypeLabel(interaction.interaction_type)}</Badge>
                          {interaction.outcome === 'positive' && <Badge variant="default">Positivo</Badge>}
                          {interaction.outcome === 'neutral' && <Badge variant="secondary">Neutral</Badge>}
                          {interaction.outcome === 'negative' && <Badge variant="destructive">Negativo</Badge>}
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">{interaction.notes}</p>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {new Date(interaction.interaction_date).toLocaleDateString('es-CO')}
                          </span>
                          {interaction.duration_minutes && (
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {interaction.duration_minutes} min
                            </span>
                          )}
                          {interaction.crm_opportunities && (
                            <span className="flex items-center gap-1">
                              <User className="h-3 w-3" />
                              {interaction.crm_opportunities.title}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
