'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { createBrowserClient } from '@/lib/supabase/client'
import { Plus, CheckCircle2, Clock, AlertCircle, Calendar, User, Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

export default function TasksPage() {
  const [tasks, setTasks] = useState<any[]>([])
  const [opportunities, setOpportunities] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const { toast } = useToast()
  const supabase = createBrowserClient()

  const [formData, setFormData] = useState({
    opportunity_id: '',
    task_type: 'call',
    title: '',
    description: '',
    due_date: new Date().toISOString().split('T')[0],
    priority: 'medium',
  })

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    setLoading(true)
    
    console.log('[v0] Loading tasks and opportunities...')
    
    const { data: tasksData } = await supabase
      .from('crm_tasks')
      .select(`
        *,
        crm_opportunities (opportunity_number, title, customer_id, customers (company_name, contact_name))
      `)
      .order('due_date', { ascending: true })

    const { data: opportunitiesData, error: oppError } = await supabase
      .from('crm_opportunities')
      .select('id, opportunity_number, title')
      .eq('status', 'open')

    console.log('[v0] Loaded opportunities:', opportunitiesData?.length || 0)
    if (oppError) console.error('[v0] Error loading opportunities:', oppError)

    if (tasksData) setTasks(tasksData)
    if (opportunitiesData) setOpportunities(opportunitiesData)
    setLoading(false)
  }

  async function handleCreateTask() {
    setLoading(true)
    const {
      data: { user },
    } = await supabase.auth.getUser()

    const { error } = await supabase.from('crm_tasks').insert({
      ...formData,
      assigned_to: user?.id,
      created_by: user?.id,
    })

    if (error) {
      toast({
        title: 'Error',
        description: 'No se pudo crear la tarea',
        variant: 'destructive',
      })
    } else {
      toast({
        title: 'Éxito',
        description: 'Tarea creada correctamente',
      })
      setIsDialogOpen(false)
      setFormData({
        opportunity_id: '',
        task_type: 'call',
        title: '',
        description: '',
        due_date: new Date().toISOString().split('T')[0],
        priority: 'medium',
      })
      loadData()
    }
    setLoading(false)
  }

  async function handleCompleteTask(taskId: string) {
    const { error } = await supabase
      .from('crm_tasks')
      .update({
        status: 'completed',
        completed_at: new Date().toISOString(),
      })
      .eq('id', taskId)

    if (error) {
      toast({
        title: 'Error',
        description: 'No se pudo completar la tarea',
        variant: 'destructive',
      })
    } else {
      toast({
        title: 'Tarea completada',
        description: 'La tarea ha sido marcada como completada',
      })
      loadData()
    }
  }

  const filteredTasks = tasks.filter(
    (task) =>
      task.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.description?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const pendingTasks = filteredTasks.filter((t) => t.status === 'pending')
  const completedTasks = filteredTasks.filter((t) => t.status === 'completed')
  const overdueTasks = pendingTasks.filter((t) => new Date(t.due_date) < new Date())

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'destructive'
      case 'medium':
        return 'default'
      case 'low':
        return 'secondary'
      default:
        return 'outline'
    }
  }

  const getTaskTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      call: 'Llamada',
      email: 'Email',
      meeting: 'Reunión',
      followup: 'Seguimiento',
      proposal: 'Propuesta',
      demo: 'Demo',
      other: 'Otro',
    }
    return labels[type] || type
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Tareas CRM</h1>
          <p className="text-muted-foreground">Gestiona tus tareas de seguimiento</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nueva Tarea
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Crear Nueva Tarea</DialogTitle>
              <DialogDescription>Crea una nueva tarea de seguimiento</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Oportunidad *</Label>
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

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Tipo de Tarea *</Label>
                  <Select value={formData.task_type} onValueChange={(value) => setFormData({ ...formData, task_type: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="call">Llamada</SelectItem>
                      <SelectItem value="email">Email</SelectItem>
                      <SelectItem value="meeting">Reunión</SelectItem>
                      <SelectItem value="followup">Seguimiento</SelectItem>
                      <SelectItem value="proposal">Propuesta</SelectItem>
                      <SelectItem value="demo">Demo</SelectItem>
                      <SelectItem value="other">Otro</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Prioridad *</Label>
                  <Select value={formData.priority} onValueChange={(value) => setFormData({ ...formData, priority: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Baja</SelectItem>
                      <SelectItem value="medium">Media</SelectItem>
                      <SelectItem value="high">Alta</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Título *</Label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Ej: Llamar para seguimiento"
                />
              </div>

              <div className="space-y-2">
                <Label>Descripción</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Detalles adicionales..."
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label>Fecha de Vencimiento *</Label>
                <Input type="date" value={formData.due_date} onChange={(e) => setFormData({ ...formData, due_date: e.target.value })} />
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button onClick={handleCreateTask} disabled={loading || !formData.opportunity_id || !formData.title}>
                  Crear Tarea
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tareas Pendientes</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingTasks.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Vencidas</CardTitle>
            <AlertCircle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{overdueTasks.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completadas</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{completedTasks.length}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Buscar tareas..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="pending">
            <TabsList>
              <TabsTrigger value="pending">Pendientes ({pendingTasks.length})</TabsTrigger>
              <TabsTrigger value="overdue">Vencidas ({overdueTasks.length})</TabsTrigger>
              <TabsTrigger value="completed">Completadas ({completedTasks.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="pending" className="space-y-4 mt-4">
              {pendingTasks.map((task) => (
                <Card key={task.id}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4 flex-1">
                        <div className="flex flex-col gap-2">
                          <div className="flex items-center gap-2">
                            <p className="font-semibold">{task.title}</p>
                            <Badge variant={getPriorityColor(task.priority)}>
                              {task.priority === 'high' ? 'Alta' : task.priority === 'medium' ? 'Media' : 'Baja'}
                            </Badge>
                            <Badge variant="outline">{getTaskTypeLabel(task.task_type)}</Badge>
                          </div>
                          {task.description && <p className="text-sm text-muted-foreground">{task.description}</p>}
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {new Date(task.due_date).toLocaleDateString('es-CO')}
                            </span>
                            {task.crm_opportunities && (
                              <span className="flex items-center gap-1">
                                <User className="h-3 w-3" />
                                {task.crm_opportunities.title}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <Button size="sm" variant="outline" onClick={() => handleCompleteTask(task.id)}>
                        <CheckCircle2 className="h-4 w-4 mr-2" />
                        Completar
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </TabsContent>

            <TabsContent value="overdue" className="space-y-4 mt-4">
              {overdueTasks.map((task) => (
                <Card key={task.id} className="border-destructive">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4 flex-1">
                        <div className="flex flex-col gap-2">
                          <div className="flex items-center gap-2">
                            <p className="font-semibold">{task.title}</p>
                            <Badge variant="destructive">Vencida</Badge>
                            <Badge variant="outline">{getTaskTypeLabel(task.task_type)}</Badge>
                          </div>
                          {task.description && <p className="text-sm text-muted-foreground">{task.description}</p>}
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1 text-destructive">
                              <AlertCircle className="h-3 w-3" />
                              Vencida el {new Date(task.due_date).toLocaleDateString('es-CO')}
                            </span>
                          </div>
                        </div>
                      </div>
                      <Button size="sm" onClick={() => handleCompleteTask(task.id)}>
                        <CheckCircle2 className="h-4 w-4 mr-2" />
                        Completar
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </TabsContent>

            <TabsContent value="completed" className="space-y-4 mt-4">
              {completedTasks.map((task) => (
                <Card key={task.id} className="opacity-60">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-4">
                      <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5" />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-semibold line-through">{task.title}</p>
                          <Badge variant="outline">{getTaskTypeLabel(task.task_type)}</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Completada el {new Date(task.completed_at).toLocaleDateString('es-CO')}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
