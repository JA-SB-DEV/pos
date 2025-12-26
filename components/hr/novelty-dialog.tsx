"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"

interface NoveltyDialogProps {
  open: boolean
  onClose: () => void
  novelty?: any
}

export function NoveltyDialog({ open, onClose, novelty }: NoveltyDialogProps) {
  const [formData, setFormData] = useState({
    employee_id: "",
    novelty_type: "extra_hours_day",
    quantity: "",
    unit_value: "",
    total_value: "",
    is_salary_component: true,
    start_date: "",
    end_date: "",
    description: "",
  })
  const [loading, setLoading] = useState(false)
  const [employees, setEmployees] = useState<any[]>([])
  const [calculatingValue, setCalculatingValue] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    if (open) {
      loadEmployees()
      
      if (novelty) {
        setFormData({
          employee_id: novelty.employee_id || "",
          novelty_type: novelty.novelty_type,
          quantity: novelty.quantity?.toString() || "",
          unit_value: novelty.unit_value?.toString() || "",
          total_value: novelty.total_value?.toString() || "",
          is_salary_component: novelty.is_salary_component ?? true,
          start_date: novelty.start_date || "",
          end_date: novelty.end_date || "",
          description: novelty.description || "",
        })
      } else {
        setFormData({
          employee_id: "",
          novelty_type: "extra_hours_day",
          quantity: "",
          unit_value: "",
          total_value: "",
          is_salary_component: true,
          start_date: new Date().toISOString().split("T")[0],
          end_date: "",
          description: "",
        })
      }
    }
  }, [open, novelty])

  const loadEmployees = async () => {
    const { data, error } = await supabase
      .from("employees")
      .select("id, first_name, last_name, employee_code, salary")
      .eq("status", "active")
      .order("first_name")

    if (!error && data) {
      setEmployees(data)
    }
  }

  const calculateValue = async () => {
    if (!formData.employee_id || !formData.quantity) return

    setCalculatingValue(true)

    try {
      const employee = employees.find(e => e.id === formData.employee_id)
      if (!employee || !employee.salary) {
        toast.error("Empleado no tiene salario configurado")
        return
      }

      const salary = employee.salary
      const hourlyRate = salary / 240 // 240 horas al mes (30 días x 8 horas)
      const quantity = parseFloat(formData.quantity)
      let unitValue = 0
      let totalValue = 0

      // Calculate based on novelty type
      switch (formData.novelty_type) {
        case "extra_hours_day":
          unitValue = hourlyRate * 1.25 // 25% surcharge
          break
        case "extra_hours_night":
          unitValue = hourlyRate * 1.75 // 75% surcharge
          break
        case "extra_hours_sunday":
          unitValue = hourlyRate * 2.0 // 100% surcharge
          break
        case "extra_hours_holiday":
          unitValue = hourlyRate * 2.0 // 100% surcharge
          break
        case "night_surcharge":
          unitValue = hourlyRate * 0.35 // 35% surcharge
          break
        case "sunday_surcharge":
          unitValue = hourlyRate * 0.75 // 75% surcharge
          break
        case "holiday_surcharge":
          unitValue = hourlyRate * 0.75 // 75% surcharge
          break
        case "sick_leave":
        case "work_accident":
          unitValue = salary / 30 // Daily rate
          break
        default:
          unitValue = 0
      }

      totalValue = unitValue * quantity

      setFormData(prev => ({
        ...prev,
        unit_value: unitValue.toFixed(2),
        total_value: totalValue.toFixed(2)
      }))

      toast.success("Valor calculado automáticamente")
    } catch (error: any) {
      console.error("Error calculating value:", error)
      toast.error("Error al calcular el valor")
    } finally {
      setCalculatingValue(false)
    }
  }

  const handleQuantityChange = (value: string) => {
    setFormData({ ...formData, quantity: value })
    
    // Auto-calculate total if unit value is set
    if (formData.unit_value) {
      const total = parseFloat(value || "0") * parseFloat(formData.unit_value || "0")
      setFormData(prev => ({ ...prev, quantity: value, total_value: total.toFixed(2) }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error("No autenticado")

      const noveltyData = {
        employee_id: formData.employee_id,
        novelty_type: formData.novelty_type,
        quantity: parseFloat(formData.quantity),
        unit_value: formData.unit_value ? parseFloat(formData.unit_value) : null,
        total_value: parseFloat(formData.total_value),
        is_salary_component: formData.is_salary_component,
        start_date: formData.start_date || null,
        end_date: formData.end_date || null,
        description: formData.description,
        status: "pending",
        created_by: user.id,
      }

      if (novelty) {
        const { created_by, ...updateData } = noveltyData
        const { error } = await supabase
          .from("payroll_novelties")
          .update(updateData)
          .eq("id", novelty.id)

        if (error) throw error
        toast.success("Novedad actualizada")
      } else {
        const { error } = await supabase
          .from("payroll_novelties")
          .insert([noveltyData])

        if (error) throw error
        toast.success("Novedad registrada")
      }

      onClose()
    } catch (error: any) {
      console.error("Error saving novelty:", error)
      toast.error(`Error: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{novelty ? "Editar" : "Nueva"} Novedad de Nómina</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="employee_id">Empleado *</Label>
              <Select
                value={formData.employee_id}
                onValueChange={(value) => setFormData({ ...formData, employee_id: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona empleado" />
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
              <Label htmlFor="novelty_type">Tipo de Novedad *</Label>
              <Select
                value={formData.novelty_type}
                onValueChange={(value) => setFormData({ ...formData, novelty_type: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="extra_hours_day">Horas Extra Diurnas</SelectItem>
                  <SelectItem value="extra_hours_night">Horas Extra Nocturnas</SelectItem>
                  <SelectItem value="extra_hours_sunday">Horas Extra Dominicales</SelectItem>
                  <SelectItem value="extra_hours_holiday">Horas Extra Festivos</SelectItem>
                  <SelectItem value="night_surcharge">Recargo Nocturno</SelectItem>
                  <SelectItem value="sunday_surcharge">Recargo Dominical</SelectItem>
                  <SelectItem value="holiday_surcharge">Recargo Festivo</SelectItem>
                  <SelectItem value="sick_leave">Incapacidad Enfermedad</SelectItem>
                  <SelectItem value="work_accident">Incapacidad Accidente Laboral</SelectItem>
                  <SelectItem value="maternity_leave">Licencia Maternidad</SelectItem>
                  <SelectItem value="paternity_leave">Licencia Paternidad</SelectItem>
                  <SelectItem value="paid_leave">Licencia Remunerada</SelectItem>
                  <SelectItem value="unpaid_leave">Licencia No Remunerada</SelectItem>
                  <SelectItem value="absence">Ausencia/Inasistencia</SelectItem>
                  <SelectItem value="commission">Comisión</SelectItem>
                  <SelectItem value="salary_bonus">Bonificación Salarial</SelectItem>
                  <SelectItem value="non_salary_bonus">Bonificación No Salarial</SelectItem>
                  <SelectItem value="salary_viatic">Viático Salarial</SelectItem>
                  <SelectItem value="non_salary_viatic">Viático No Salarial</SelectItem>
                  <SelectItem value="vacation">Vacaciones</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="quantity">Cantidad (horas/días) *</Label>
              <div className="flex gap-2">
                <Input
                  id="quantity"
                  type="number"
                  step="0.01"
                  value={formData.quantity}
                  onChange={(e) => handleQuantityChange(e.target.value)}
                  required
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={calculateValue}
                  disabled={calculatingValue || !formData.employee_id}
                >
                  Calcular
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="unit_value">Valor Unitario</Label>
              <Input
                id="unit_value"
                type="number"
                step="0.01"
                value={formData.unit_value}
                onChange={(e) => setFormData({ ...formData, unit_value: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="total_value">Valor Total *</Label>
              <Input
                id="total_value"
                type="number"
                step="0.01"
                value={formData.total_value}
                onChange={(e) => setFormData({ ...formData, total_value: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="start_date">Fecha Inicio</Label>
              <Input
                id="start_date"
                type="date"
                value={formData.start_date}
                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="end_date">Fecha Fin</Label>
              <Input
                id="end_date"
                type="date"
                value={formData.end_date}
                onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descripción</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={2}
            />
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="is_salary_component"
              checked={formData.is_salary_component}
              onCheckedChange={(checked) => setFormData({ ...formData, is_salary_component: checked as boolean })}
            />
            <Label htmlFor="is_salary_component" className="cursor-pointer">
              Afecta base de seguridad social
            </Label>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Guardando..." : "Guardar"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
