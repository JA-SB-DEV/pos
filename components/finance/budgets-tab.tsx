"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { createBrowserClient } from "@/lib/supabase/client"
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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { Plus, TrendingUp, AlertCircle, CheckCircle2 } from "lucide-react"
import { useCurrencyFormat } from "@/hooks/use-currency-format"
import { Textarea } from "@/components/ui/textarea"

interface Budget {
  id: string
  budget_number: string
  name: string
  budget_type: string
  start_date: string
  end_date: string
  total_amount: number
  status: string
  description: string
  cost_centers: { name: string } | null
}

export function BudgetsTab() {
  const supabase = createBrowserClient()
  const { formatCOP } = useCurrencyFormat()
  const [loading, setLoading] = useState(true)
  const [budgets, setBudgets] = useState<Budget[]>([])
  const [costCenters, setCostCenters] = useState<any[]>([])
  const [openNewBudget, setOpenNewBudget] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    budget_type: "annual",
    start_date: "",
    end_date: "",
    total_amount: "",
    cost_center_id: "",
    description: "",
  })

  useEffect(() => {
    loadBudgets()
    loadCostCenters()
  }, [])

  async function loadBudgets() {
    setLoading(true)
    const { data, error } = await supabase
      .from("budgets")
      .select("*, cost_centers(name)")
      .order("created_at", { ascending: false })

    if (!error && data) {
      setBudgets(data)
    }
    setLoading(false)
  }

  async function loadCostCenters() {
    const { data, error } = await supabase
      .from("cost_centers")
      .select("id, code, name")
      .eq("is_active", true)
      .order("name")

    if (!error && data) {
      setCostCenters(data)
    }
  }

  async function handleCreateBudget(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    try {
      const budgetNumber = `PRE-${Date.now().toString().slice(-6)}`

      const { error } = await supabase.from("budgets").insert({
        budget_number: budgetNumber,
        name: formData.name,
        budget_type: formData.budget_type,
        start_date: formData.start_date,
        end_date: formData.end_date,
        total_amount: Number.parseFloat(formData.total_amount),
        cost_center_id: formData.cost_center_id || null,
        description: formData.description,
        status: "draft",
      })

      if (error) throw error

      toast.success("Presupuesto creado exitosamente")
      setOpenNewBudget(false)
      setFormData({
        name: "",
        budget_type: "annual",
        start_date: "",
        end_date: "",
        total_amount: "",
        cost_center_id: "",
        description: "",
      })
      loadBudgets()
    } catch (error: any) {
      toast.error("Error al crear presupuesto: " + error.message)
    } finally {
      setLoading(false)
    }
  }

  const totalBudget = budgets.reduce((sum, b) => sum + (b.total_amount || 0), 0)
  const activeBudgets = budgets.filter((b) => b.status === "active")

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-semibold">Gestión de Presupuestos</h2>
          <p className="text-sm text-muted-foreground">Planifica y controla tus gastos por período</p>
        </div>
        <Dialog open={openNewBudget} onOpenChange={setOpenNewBudget}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Nuevo Presupuesto
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Crear Presupuesto</DialogTitle>
              <DialogDescription>Configura un nuevo presupuesto para controlar gastos</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreateBudget} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nombre del Presupuesto *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Ej: Presupuesto 2025"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="budget_type">Tipo *</Label>
                  <Select
                    value={formData.budget_type}
                    onValueChange={(value) => setFormData({ ...formData, budget_type: value })}
                  >
                    <SelectTrigger id="budget_type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="annual">Anual</SelectItem>
                      <SelectItem value="quarterly">Trimestral</SelectItem>
                      <SelectItem value="monthly">Mensual</SelectItem>
                      <SelectItem value="project">Por Proyecto</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="start_date">Fecha Inicio *</Label>
                  <Input
                    id="start_date"
                    type="date"
                    value={formData.start_date}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="end_date">Fecha Fin *</Label>
                  <Input
                    id="end_date"
                    type="date"
                    value={formData.end_date}
                    onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="total_amount">Monto Total (COP) *</Label>
                  <Input
                    id="total_amount"
                    type="number"
                    step="0.01"
                    value={formData.total_amount}
                    onChange={(e) => setFormData({ ...formData, total_amount: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cost_center">Centro de Costos</Label>
                  <Select
                    value={formData.cost_center_id}
                    onValueChange={(value) => setFormData({ ...formData, cost_center_id: value })}
                  >
                    <SelectTrigger id="cost_center">
                      <SelectValue placeholder="Seleccionar (opcional)" />
                    </SelectTrigger>
                    <SelectContent>
                      {costCenters.map((cc) => (
                        <SelectItem key={cc.id} value={cc.id}>
                          {cc.code} - {cc.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Descripción</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe el propósito de este presupuesto..."
                />
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setOpenNewBudget(false)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? "Creando..." : "Crear Presupuesto"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Presupuestado</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCOP(totalBudget)}</div>
            <p className="text-xs text-muted-foreground">
              {budgets.length} {budgets.length === 1 ? "presupuesto" : "presupuestos"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Presupuestos Activos</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeBudgets.length}</div>
            <p className="text-xs text-muted-foreground">En ejecución actualmente</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Alerta</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground">Presupuestos sobre el límite</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Listado de Presupuestos</CardTitle>
          <CardDescription>Visualiza y gestiona todos los presupuestos</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">Cargando...</div>
          ) : budgets.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No hay presupuestos creados</div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Número</TableHead>
                    <TableHead>Nombre</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Período</TableHead>
                    <TableHead className="text-right">Monto</TableHead>
                    <TableHead>Estado</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {budgets.map((budget) => (
                    <TableRow key={budget.id}>
                      <TableCell className="font-mono">{budget.budget_number}</TableCell>
                      <TableCell className="font-medium">{budget.name}</TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {budget.budget_type === "annual"
                            ? "Anual"
                            : budget.budget_type === "quarterly"
                              ? "Trimestral"
                              : budget.budget_type === "monthly"
                                ? "Mensual"
                                : "Proyecto"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(budget.start_date).toLocaleDateString()} -{" "}
                        {new Date(budget.end_date).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right font-semibold">{formatCOP(budget.total_amount)}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            budget.status === "active" ? "default" : budget.status === "draft" ? "secondary" : "outline"
                          }
                        >
                          {budget.status === "active" ? "Activo" : budget.status === "draft" ? "Borrador" : "Cerrado"}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
