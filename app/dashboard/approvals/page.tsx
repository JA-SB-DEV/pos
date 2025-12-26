"use client"

import { useState, useEffect } from "react"
import { createBrowserClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { useToast } from "@/hooks/use-toast"
import {
  CheckCircle2,
  XCircle,
  Clock,
  FileText,
  ShoppingCart,
  DollarSign,
  Calendar,
  Plus,
  Settings,
  User,
} from "lucide-react"
import { formatCurrency } from "@/lib/utils"
import { ModuleHelpButton } from "@/components/ui/module-help-button"

interface ApprovalRequest {
  id: string
  module: string
  action: string
  reference_id: string
  reference_number: string
  amount: number
  status: string
  requested_by: string
  requested_by_name: string
  requested_at: string
  description: string
  metadata?: any
}

interface ApprovalRule {
  id: string
  module: string
  action: string
  condition_type: string
  condition_value: number
  approval_levels: number
  is_active: boolean
}

export default function ApprovalsPage() {
  const [pendingApprovals, setPendingApprovals] = useState<ApprovalRequest[]>([])
  const [approvalRules, setApprovalRules] = useState<ApprovalRule[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedRequest, setSelectedRequest] = useState<ApprovalRequest | null>(null)
  const [comment, setComment] = useState("")
  const [showRuleDialog, setShowRuleDialog] = useState(false)
  const [savingRule, setSavingRule] = useState(false)
  const [newRule, setNewRule] = useState<Partial<ApprovalRule>>({
    module: "expenses",
    action: "create",
    condition_type: "amount_greater_than",
    condition_value: 1000000,
    approval_levels: 1,
    is_active: true,
  })

  const supabase = createBrowserClient()
  const { toast } = useToast()

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      // Load approval rules
      const { data: rules, error: rulesError } = await supabase
        .from("approval_rules")
        .select("*")
        .order("module", { ascending: true })

      if (rulesError) {
        console.error("[v0] Error loading rules:", rulesError)
      }

      setApprovalRules(rules || [])

      // Load pending items from expenses
      const { data: expenses } = await supabase
        .from("expenses")
        .select("*, profiles:created_by(full_name)")
        .eq("status", "pending")
        .order("created_at", { ascending: false })

      // Load pending items from purchases
      const { data: purchases } = await supabase
        .from("purchase_orders")
        .select("*, profiles:created_by(full_name), suppliers(company_name)")
        .eq("status", "pending")
        .order("created_at", { ascending: false })

      // Load pending time off requests
      const { data: timeOffRequests } = await supabase
        .from("time_off_requests")
        .select("*, employees(first_name, last_name)")
        .eq("status", "pending")
        .order("created_at", { ascending: false })

      // Transform to approval requests format
      const expenseApprovals: ApprovalRequest[] = (expenses || []).map((e: any) => ({
        id: e.id,
        module: "expenses",
        action: "create",
        reference_id: e.id,
        reference_number: e.expense_number || `EXP-${e.id.slice(0, 8).toUpperCase()}`,
        amount: e.amount || 0,
        status: "pending",
        requested_by: e.created_by,
        requested_by_name: e.profiles?.full_name || "Usuario",
        requested_at: e.created_at,
        description: e.description || "Gasto pendiente de aprobación",
      }))

      const purchaseApprovals: ApprovalRequest[] = (purchases || []).map((p: any) => ({
        id: p.id,
        module: "purchases",
        action: "create",
        reference_id: p.id,
        reference_number: p.order_number || `PO-${p.id.slice(0, 8).toUpperCase()}`,
        amount: p.total_amount || 0,
        status: "pending",
        requested_by: p.created_by,
        requested_by_name: p.profiles?.full_name || "Usuario",
        requested_at: p.created_at,
        description: `Orden de compra a ${p.suppliers?.company_name || "Proveedor"}`,
      }))

      const leaveApprovals: ApprovalRequest[] = (timeOffRequests || []).map((r: any) => ({
        id: r.id,
        module: "time_off",
        action: "request",
        reference_id: r.id,
        reference_number: `PER-${r.id.slice(0, 8).toUpperCase()}`,
        amount: r.total_days || 0,
        status: "pending",
        requested_by: r.employee_id,
        requested_by_name: r.employees ? `${r.employees.first_name} ${r.employees.last_name}` : "Empleado",
        requested_at: r.created_at,
        description: `Solicitud de ${r.request_type || "permiso"}: ${r.reason || "Sin razón especificada"}`,
      }))

      setPendingApprovals([...expenseApprovals, ...purchaseApprovals, ...leaveApprovals])
    } catch (error) {
      console.error("[v0] Error loading approvals:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "No se pudieron cargar las aprobaciones",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (request: ApprovalRequest) => {
    try {
      let updateTable = ""
      let updateData: any = { status: "approved" }

      switch (request.module) {
        case "expenses":
          updateTable = "expenses"
          break
        case "purchases":
          updateTable = "purchase_orders"
          break
        case "time_off":
          updateTable = "time_off_requests"
          updateData = {
            status: "approved",
            reviewed_at: new Date().toISOString(),
          }
          break
      }

      if (updateTable) {
        const { error } = await supabase.from(updateTable).update(updateData).eq("id", request.reference_id)

        if (error) throw error

        toast({
          title: "Aprobado",
          description: `${request.reference_number} ha sido aprobado correctamente`,
        })

        // Remove from list
        setPendingApprovals((prev) => prev.filter((p) => p.id !== request.id))
      }
    } catch (error) {
      console.error("[v0] Error approving:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Error al aprobar la solicitud",
      })
    }
    setSelectedRequest(null)
    setComment("")
  }

  const handleReject = async (request: ApprovalRequest) => {
    try {
      let updateTable = ""
      let updateData: any = { status: "rejected" }

      switch (request.module) {
        case "expenses":
          updateTable = "expenses"
          updateData.notes = comment || "Rechazado"
          break
        case "purchases":
          updateTable = "purchase_orders"
          updateData.notes = comment || "Rechazado"
          break
        case "time_off":
          updateTable = "time_off_requests"
          updateData = {
            status: "rejected",
            reviewed_at: new Date().toISOString(),
            review_notes: comment || "Rechazado",
          }
          break
      }

      if (updateTable) {
        const { error } = await supabase.from(updateTable).update(updateData).eq("id", request.reference_id)

        if (error) throw error

        toast({
          title: "Rechazado",
          description: `${request.reference_number} ha sido rechazado`,
        })

        // Remove from list
        setPendingApprovals((prev) => prev.filter((p) => p.id !== request.id))
      }
    } catch (error) {
      console.error("[v0] Error rejecting:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Error al rechazar la solicitud",
      })
    }
    setSelectedRequest(null)
    setComment("")
  }

  const handleSaveRule = async () => {
    setSavingRule(true)
    try {
      const { data, error } = await supabase
        .from("approval_rules")
        .insert([
          {
            module: newRule.module,
            action: newRule.action,
            condition_type: newRule.condition_type,
            condition_value: newRule.condition_value,
            approval_levels: newRule.approval_levels,
            is_active: newRule.is_active,
          },
        ])
        .select()

      if (error) {
        console.error("[v0] Error saving rule:", error)
        throw error
      }

      toast({
        title: "Regla creada",
        description: "Regla de aprobación creada correctamente",
      })

      setShowRuleDialog(false)
      setNewRule({
        module: "expenses",
        action: "create",
        condition_type: "amount_greater_than",
        condition_value: 1000000,
        approval_levels: 1,
        is_active: true,
      })
      loadData()
    } catch (error: any) {
      console.error("[v0] Error creating rule:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Error al crear la regla",
      })
    } finally {
      setSavingRule(false)
    }
  }

  const handleDeleteRule = async (ruleId: string) => {
    if (!confirm("¿Eliminar esta regla de aprobación?")) return

    try {
      const { error } = await supabase.from("approval_rules").delete().eq("id", ruleId)

      if (error) throw error

      toast({
        title: "Regla eliminada",
        description: "La regla ha sido eliminada correctamente",
      })

      setApprovalRules((prev) => prev.filter((r) => r.id !== ruleId))
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "No se pudo eliminar la regla",
      })
    }
  }

  const getModuleIcon = (module: string) => {
    switch (module) {
      case "expenses":
        return <DollarSign className="h-4 w-4" />
      case "purchases":
        return <ShoppingCart className="h-4 w-4" />
      case "time_off":
        return <Calendar className="h-4 w-4" />
      default:
        return <FileText className="h-4 w-4" />
    }
  }

  const getModuleName = (module: string) => {
    switch (module) {
      case "expenses":
        return "Gastos"
      case "purchases":
        return "Compras"
      case "time_off":
        return "Permisos"
      default:
        return module
    }
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Centro de Aprobaciones</h1>
          <p className="text-muted-foreground mt-1">Gestiona las solicitudes que requieren tu aprobación</p>
        </div>
        <Button onClick={() => setShowRuleDialog(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Nueva Regla
        </Button>
        <ModuleHelpButton moduleKey="approvals" />
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="bg-gradient-to-br from-amber-500/10 to-amber-500/5 border-amber-500/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-amber-600">Pendientes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{pendingApprovals.length}</div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-blue-500/10 to-blue-500/5 border-blue-500/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-blue-600">Gastos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{pendingApprovals.filter((a) => a.module === "expenses").length}</div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-purple-500/10 to-purple-500/5 border-purple-500/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-purple-600">Compras</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{pendingApprovals.filter((a) => a.module === "purchases").length}</div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 border-emerald-500/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-emerald-600">Permisos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{pendingApprovals.filter((a) => a.module === "time_off").length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="pending" className="space-y-4">
        <TabsList>
          <TabsTrigger value="pending">
            Pendientes
            {pendingApprovals.length > 0 && (
              <Badge variant="secondary" className="ml-2">
                {pendingApprovals.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="rules">Reglas de Aprobación</TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4">
          {loading ? (
            <Card>
              <CardContent className="p-8 text-center text-muted-foreground">Cargando...</CardContent>
            </Card>
          ) : pendingApprovals.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <CheckCircle2 className="h-12 w-12 mx-auto mb-4 text-emerald-500" />
                <p className="text-lg font-medium">Sin solicitudes pendientes</p>
                <p className="text-muted-foreground mt-1">Todas las solicitudes han sido procesadas</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {pendingApprovals.map((request) => (
                <Card key={request.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="p-2 rounded-lg bg-primary/10">{getModuleIcon(request.module)}</div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{request.reference_number}</span>
                            <Badge variant="outline">{getModuleName(request.module)}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mt-0.5">{request.description}</p>
                          <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <User className="h-3 w-3" />
                              {request.requested_by_name}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {new Date(request.requested_at).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          {request.module !== "time_off" ? (
                            <span className="text-lg font-semibold">{formatCurrency(request.amount)}</span>
                          ) : (
                            <span className="text-lg font-semibold">{request.amount} días</span>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-red-600 hover:text-red-700 hover:bg-red-50 bg-transparent"
                            onClick={() => setSelectedRequest(request)}
                          >
                            <XCircle className="h-4 w-4 mr-1" />
                            Rechazar
                          </Button>
                          <Button
                            size="sm"
                            className="bg-emerald-600 hover:bg-emerald-700"
                            onClick={() => handleApprove(request)}
                          >
                            <CheckCircle2 className="h-4 w-4 mr-1" />
                            Aprobar
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="rules" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Reglas de Aprobación</CardTitle>
              <CardDescription>Define las condiciones que requieren aprobación</CardDescription>
            </CardHeader>
            <CardContent>
              {approvalRules.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Settings className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No hay reglas de aprobación configuradas</p>
                  <Button className="mt-4" onClick={() => setShowRuleDialog(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Crear Primera Regla
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {approvalRules.map((rule) => (
                    <div key={rule.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        {getModuleIcon(rule.module)}
                        <div>
                          <span className="font-medium capitalize">{getModuleName(rule.module)}</span>
                          <p className="text-sm text-muted-foreground">
                            {rule.condition_type === "amount_greater_than"
                              ? `Monto mayor a ${formatCurrency(rule.condition_value)}`
                              : rule.condition_type === "days_greater_than"
                                ? `Más de ${rule.condition_value} días`
                                : rule.condition_type}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <Badge variant={rule.is_active ? "default" : "secondary"}>
                          {rule.is_active ? "Activa" : "Inactiva"}
                        </Badge>
                        <span className="text-sm text-muted-foreground">{rule.approval_levels} nivel(es)</span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          onClick={() => handleDeleteRule(rule.id)}
                        >
                          <XCircle className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Reject Dialog */}
      <Dialog open={!!selectedRequest} onOpenChange={() => setSelectedRequest(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rechazar Solicitud</DialogTitle>
            <DialogDescription>Por favor, proporciona una razón para rechazar esta solicitud.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Comentario</Label>
              <Textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Escribe la razón del rechazo..."
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedRequest(null)}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={() => selectedRequest && handleReject(selectedRequest)}>
              Rechazar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* New Rule Dialog */}
      <Dialog open={showRuleDialog} onOpenChange={setShowRuleDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nueva Regla de Aprobación</DialogTitle>
            <DialogDescription>Define cuándo se requiere aprobación para una acción</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Módulo</Label>
                <Select value={newRule.module} onValueChange={(value) => setNewRule({ ...newRule, module: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="expenses">Gastos</SelectItem>
                    <SelectItem value="purchases">Compras</SelectItem>
                    <SelectItem value="time_off">Permisos</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Condición</Label>
                <Select
                  value={newRule.condition_type}
                  onValueChange={(value) => setNewRule({ ...newRule, condition_type: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="amount_greater_than">Monto mayor a</SelectItem>
                    <SelectItem value="days_greater_than">Días mayor a</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Valor</Label>
                <Input
                  type="number"
                  value={newRule.condition_value}
                  onChange={(e) => setNewRule({ ...newRule, condition_value: Number(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label>Niveles de Aprobación</Label>
                <Input
                  type="number"
                  min="1"
                  max="5"
                  value={newRule.approval_levels}
                  onChange={(e) => setNewRule({ ...newRule, approval_levels: Number(e.target.value) })}
                />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <Label>Regla Activa</Label>
              <Switch
                checked={newRule.is_active}
                onCheckedChange={(checked) => setNewRule({ ...newRule, is_active: checked })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRuleDialog(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSaveRule} disabled={savingRule}>
              {savingRule ? "Guardando..." : "Crear Regla"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
