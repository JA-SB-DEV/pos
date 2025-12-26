"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { createBrowserClient } from "@/lib/supabase/client"
import { Clock, Plus, Edit, Trash2, Users } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"

export default function EmployeeShiftsPage() {
  const [shifts, setShifts] = useState<any[]>([])
  const [employees, setEmployees] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingShift, setEditingShift] = useState<any>(null)
  const { toast } = useToast()
  const supabase = createBrowserClient()

  const [formData, setFormData] = useState({
    employee_id: "",
    shift_name: "",
    day_of_week: "1",
    start_time: "08:00",
    end_time: "17:00",
    break_duration_minutes: "60",
    is_active: true,
  })

  const daysOfWeek = [
    { value: "0", label: "Domingo" },
    { value: "1", label: "Lunes" },
    { value: "2", label: "Martes" },
    { value: "3", label: "Miércoles" },
    { value: "4", label: "Jueves" },
    { value: "5", label: "Viernes" },
    { value: "6", label: "Sábado" },
  ]

  useEffect(() => {
    loadEmployees()
    loadShifts()
  }, [])

  async function loadEmployees() {
    const { data } = await supabase
      .from("employees")
      .select("id, first_name, last_name, employee_code")
      .eq("status", "active")
      .order("first_name")

    if (data) {
      setEmployees(data)
    }
  }

  async function loadShifts() {
    const { data } = await supabase
      .from("employee_shifts")
      .select(`
        *,
        employee:employees(first_name, last_name, employee_code)
      `)
      .order("employee_id")
      .order("day_of_week")

    if (data) {
      setShifts(data)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    const shiftData = {
      employee_id: formData.employee_id,
      shift_name: formData.shift_name,
      day_of_week: Number.parseInt(formData.day_of_week),
      start_time: formData.start_time,
      end_time: formData.end_time,
      break_duration_minutes: Number.parseInt(formData.break_duration_minutes),
      is_active: formData.is_active,
      effective_from: new Date().toISOString().split("T")[0],
    }

    if (editingShift) {
      const { error } = await supabase.from("employee_shifts").update(shiftData).eq("id", editingShift.id)

      if (error) {
        toast({
          title: "Error",
          description: "No se pudo actualizar el turno",
          variant: "destructive",
        })
      } else {
        toast({
          title: "Turno Actualizado",
          description: "El turno se actualizó correctamente",
        })
        setDialogOpen(false)
        resetForm()
        loadShifts()
      }
    } else {
      const { error } = await supabase.from("employee_shifts").insert(shiftData)

      if (error) {
        toast({
          title: "Error",
          description: "No se pudo crear el turno",
          variant: "destructive",
        })
      } else {
        toast({
          title: "Turno Creado",
          description: "El nuevo turno se creó correctamente",
        })
        setDialogOpen(false)
        resetForm()
        loadShifts()
      }
    }

    setLoading(false)
  }

  async function handleDelete(id: string) {
    if (!confirm("¿Estás seguro de eliminar este turno?")) return

    const { error } = await supabase.from("employee_shifts").delete().eq("id", id)

    if (error) {
      toast({
        title: "Error",
        description: "No se pudo eliminar el turno",
        variant: "destructive",
      })
    } else {
      toast({
        title: "Turno Eliminado",
        description: "El turno se eliminó correctamente",
      })
      loadShifts()
    }
  }

  function handleEdit(shift: any) {
    setEditingShift(shift)
    setFormData({
      employee_id: shift.employee_id,
      shift_name: shift.shift_name,
      day_of_week: shift.day_of_week.toString(),
      start_time: shift.start_time,
      end_time: shift.end_time,
      break_duration_minutes: shift.break_duration_minutes.toString(),
      is_active: shift.is_active,
    })
    setDialogOpen(true)
  }

  function resetForm() {
    setEditingShift(null)
    setFormData({
      employee_id: "",
      shift_name: "",
      day_of_week: "1",
      start_time: "08:00",
      end_time: "17:00",
      break_duration_minutes: "60",
      is_active: true,
    })
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Turnos de Empleados</h1>
          <p className="text-muted-foreground">Gestiona los horarios de trabajo de cada empleado</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="mr-2 h-4 w-4" />
              Nuevo Turno
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editingShift ? "Editar Turno" : "Nuevo Turno"}</DialogTitle>
              <DialogDescription>Define el horario de trabajo para un empleado en un día específico</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="employee_id">Empleado</Label>
                  <Select
                    value={formData.employee_id}
                    onValueChange={(value) => setFormData({ ...formData, employee_id: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona un empleado" />
                    </SelectTrigger>
                    <SelectContent>
                      {employees.map((emp) => (
                        <SelectItem key={emp.id} value={emp.id}>
                          {emp.first_name} {emp.last_name} ({emp.employee_code})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="shift_name">Nombre del Turno</Label>
                  <Input
                    id="shift_name"
                    value={formData.shift_name}
                    onChange={(e) => setFormData({ ...formData, shift_name: e.target.value })}
                    placeholder="Ej: Turno Matutino"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="day_of_week">Día de la Semana</Label>
                <Select
                  value={formData.day_of_week}
                  onValueChange={(value) => setFormData({ ...formData, day_of_week: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {daysOfWeek.map((day) => (
                      <SelectItem key={day.value} value={day.value}>
                        {day.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="start_time">Hora de Entrada</Label>
                  <Input
                    id="start_time"
                    type="time"
                    value={formData.start_time}
                    onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="end_time">Hora de Salida</Label>
                  <Input
                    id="end_time"
                    type="time"
                    value={formData.end_time}
                    onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="break_duration_minutes">Descanso (min)</Label>
                  <Input
                    id="break_duration_minutes"
                    type="number"
                    value={formData.break_duration_minutes}
                    onChange={(e) => setFormData({ ...formData, break_duration_minutes: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-4">
                <Button type="submit" disabled={loading} className="flex-1">
                  {editingShift ? "Actualizar" : "Crear"} Turno
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setDialogOpen(false)
                    resetForm()
                  }}
                >
                  Cancelar
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-4">
        {shifts.map((shift) => (
          <Card key={shift.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    {shift.employee
                      ? `${shift.employee.first_name} ${shift.employee.last_name}`
                      : "Empleado desconocido"}
                  </CardTitle>
                  <CardDescription className="mt-1">
                    {shift.shift_name} - {daysOfWeek.find((d) => d.value === shift.day_of_week.toString())?.label}
                  </CardDescription>
                </div>
                <Badge variant={shift.is_active ? "default" : "outline"}>
                  {shift.is_active ? "Activo" : "Inactivo"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Entrada:</span>
                  <p className="font-medium flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {shift.start_time}
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground">Salida:</span>
                  <p className="font-medium flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {shift.end_time}
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground">Descanso:</span>
                  <p className="font-medium">{shift.break_duration_minutes} min</p>
                </div>
              </div>

              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => handleEdit(shift)} className="flex-1">
                  <Edit className="h-4 w-4 mr-1" />
                  Editar
                </Button>
                <Button variant="destructive" size="sm" onClick={() => handleDelete(shift.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {shifts.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Clock className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No hay turnos configurados</h3>
            <p className="text-muted-foreground mb-4">Crea el primer turno para definir los horarios de trabajo</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
