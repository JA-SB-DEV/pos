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
import { Plus, Building2, DollarSign, Users } from "lucide-react"
import { useCurrencyFormat } from "@/hooks/use-currency-format"
import { Textarea } from "@/components/ui/textarea"

interface CostCenter {
  id: string
  code: string
  name: string
  description: string
  budget_amount: number
  is_active: boolean
  manager_id: string | null
  parent_id: string | null
  profiles: { full_name: string } | null
}

export function CostCentersTab() {
  const supabase = createBrowserClient()
  const { formatCOP } = useCurrencyFormat()
  const [loading, setLoading] = useState(true)
  const [costCenters, setCostCenters] = useState<CostCenter[]>([])
  const [employees, setEmployees] = useState<any[]>([])
  const [openNew, setOpenNew] = useState(false)
  const [formData, setFormData] = useState({
    code: "",
    name: "",
    description: "",
    budget_amount: "",
    manager_id: "",
    parent_id: "",
  })

  useEffect(() => {
    loadCostCenters()
    loadEmployees()
  }, [])

  async function loadCostCenters() {
    setLoading(true)
    const { data, error } = await supabase.from("cost_centers").select("*, profiles(full_name)").order("code")

    if (!error && data) {
      setCostCenters(data)
    }
    setLoading(false)
  }

  async function loadEmployees() {
    const { data, error } = await supabase.from("profiles").select("id, full_name, email").order("full_name")

    if (!error && data) {
      setEmployees(data)
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    try {
      const { error } = await supabase.from("cost_centers").insert({
        code: formData.code,
        name: formData.name,
        description: formData.description,
        budget_amount: Number.parseFloat(formData.budget_amount || "0"),
        manager_id: formData.manager_id || null,
        parent_id: formData.parent_id || null,
        is_active: true,
      })

      if (error) throw error

      toast.success("Centro de costos creado exitosamente")
      setOpenNew(false)
      setFormData({
        code: "",
        name: "",
        description: "",
        budget_amount: "",
        manager_id: "",
        parent_id: "",
      })
      loadCostCenters()
    } catch (error: any) {
      toast.error("Error al crear centro de costos: " + error.message)
    } finally {
      setLoading(false)
    }
  }

  const totalBudget = costCenters.reduce((sum, cc) => sum + (cc.budget_amount || 0), 0)
  const activeCenters = costCenters.filter((cc) => cc.is_active)

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-semibold">Gestión de Centros de Costos</h2>
          <p className="text-sm text-muted-foreground">Organiza tus gastos por áreas y proyectos</p>
        </div>
        <Dialog open={openNew} onOpenChange={setOpenNew}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Nuevo Centro
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Crear Centro de Costos</DialogTitle>
              <DialogDescription>Configura un nuevo centro de costos para controlar gastos</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="code">Código *</Label>
                  <Input
                    id="code"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    placeholder="Ej: CC-001"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="name">Nombre *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Ej: Área de Ventas"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="budget_amount">Presupuesto Asignado (COP)</Label>
                  <Input
                    id="budget_amount"
                    type="number"
                    step="0.01"
                    value={formData.budget_amount}
                    onChange={(e) => setFormData({ ...formData, budget_amount: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="manager">Responsable</Label>
                  <Select
                    value={formData.manager_id}
                    onValueChange={(value) => setFormData({ ...formData, manager_id: value })}
                  >
                    <SelectTrigger id="manager">
                      <SelectValue placeholder="Seleccionar (opcional)" />
                    </SelectTrigger>
                    <SelectContent>
                      {employees.map((emp) => (
                        <SelectItem key={emp.id} value={emp.id}>
                          {emp.full_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 col-span-2">
                  <Label htmlFor="parent">Centro de Costos Padre</Label>
                  <Select
                    value={formData.parent_id}
                    onValueChange={(value) => setFormData({ ...formData, parent_id: value })}
                  >
                    <SelectTrigger id="parent">
                      <SelectValue placeholder="Ninguno (opcional)" />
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
                  placeholder="Describe el propósito de este centro de costos..."
                />
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setOpenNew(false)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? "Creando..." : "Crear Centro de Costos"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Centros</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{costCenters.length}</div>
            <p className="text-xs text-muted-foreground">{activeCenters.length} activos</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Presupuesto Total</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCOP(totalBudget)}</div>
            <p className="text-xs text-muted-foreground">Asignado a centros de costos</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Con Responsable</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{costCenters.filter((cc) => cc.manager_id).length}</div>
            <p className="text-xs text-muted-foreground">Tienen responsable asignado</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Listado de Centros</CardTitle>
          <CardDescription>Visualiza y gestiona todos los centros de costos</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">Cargando...</div>
          ) : costCenters.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No hay centros de costos creados</div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Código</TableHead>
                    <TableHead>Nombre</TableHead>
                    <TableHead>Responsable</TableHead>
                    <TableHead className="text-right">Presupuesto</TableHead>
                    <TableHead>Estado</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {costCenters.map((cc) => (
                    <TableRow key={cc.id}>
                      <TableCell className="font-mono">{cc.code}</TableCell>
                      <TableCell className="font-medium">{cc.name}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {cc.profiles?.full_name || "Sin asignar"}
                      </TableCell>
                      <TableCell className="text-right font-semibold">{formatCOP(cc.budget_amount || 0)}</TableCell>
                      <TableCell>
                        <Badge variant={cc.is_active ? "default" : "secondary"}>
                          {cc.is_active ? "Activo" : "Inactivo"}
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
