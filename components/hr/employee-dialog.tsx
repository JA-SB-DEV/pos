"use client"

import type React from "react"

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

interface EmployeeDialogProps {
  open: boolean
  onClose: () => void
  employee?: any
}

export function EmployeeDialog({ open, onClose, employee }: EmployeeDialogProps) {
  const [formData, setFormData] = useState({
    employee_code: "",
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    date_of_birth: "",
    address: "",
    city: "",
    state: "",
    country: "Colombia",
    postal_code: "",
    position: "",
    department: "",
    hire_date: new Date().toISOString().split("T")[0],
    salary: "",
    contract_type: "indefinite",
    salary_type: "fixed",
    work_schedule: "08:00-17:00",
    contract_start_date: new Date().toISOString().split("T")[0],
    contract_end_date: "",
    arl_risk_level_id: "",
    transport_allowance: false,
    eps_name: "",
    afp_name: "",
    compensation_fund: "",
    severance_fund: "",
    employment_type: "full_time",
    status: "active",
    emergency_contact: "",
    emergency_phone: "",
    tax_id: "",
    social_security: "",
    bank_account: "",
    notes: "",
  })
  const [loading, setLoading] = useState(false)
  const [riskLevels, setRiskLevels] = useState<any[]>([])
  const supabase = createClient()

  useEffect(() => {
    if (open) {
      loadRiskLevels()
      
      if (employee) {
        setFormData({
          employee_code: employee.employee_code || "",
          first_name: employee.first_name || "",
          last_name: employee.last_name || "",
          email: employee.email || "",
          phone: employee.phone || "",
          date_of_birth: employee.date_of_birth || "",
          address: employee.address || "",
          city: employee.city || "",
          state: employee.state || "",
          country: employee.country || "Colombia",
          postal_code: employee.postal_code || "",
          position: employee.position || "",
          department: employee.department || "",
          hire_date: employee.hire_date || new Date().toISOString().split("T")[0],
          salary: employee.salary?.toString() || "",
          contract_type: employee.contract_type || "indefinite",
          salary_type: employee.salary_type || "fixed",
          work_schedule: employee.work_schedule || "08:00-17:00",
          contract_start_date: employee.contract_start_date || new Date().toISOString().split("T")[0],
          contract_end_date: employee.contract_end_date || "",
          arl_risk_level_id: employee.arl_risk_level_id || "",
          transport_allowance: employee.transport_allowance || false,
          eps_name: employee.eps_name || "",
          afp_name: employee.afp_name || "",
          compensation_fund: employee.compensation_fund || "",
          severance_fund: employee.severance_fund || "",
          employment_type: employee.employment_type || "full_time",
          status: employee.status || "active",
          emergency_contact: employee.emergency_contact || "",
          emergency_phone: employee.emergency_phone || "",
          tax_id: employee.tax_id || "",
          social_security: employee.social_security || "",
          bank_account: employee.bank_account || "",
          notes: employee.notes || "",
        })
      } else {
        generateEmployeeCode()
      }
    }
  }, [open, employee])

  const loadRiskLevels = async () => {
    const { data, error } = await supabase
      .from("arl_risk_levels")
      .select("*")
      .eq("is_active", true)
      .order("class")

    if (!error && data) {
      setRiskLevels(data)
    }
  }

  const generateEmployeeCode = async () => {
    const { count } = await supabase.from("employees").select("*", { count: "exact", head: true })

    const nextNumber = (count || 0) + 1
    setFormData((prev) => ({ ...prev, employee_code: `EMP-${nextNumber.toString().padStart(5, "0")}` }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error("No autenticado")

      const employeeData = {
        ...formData,
        date_of_birth: formData.date_of_birth || null,
        salary: formData.salary ? Number.parseFloat(formData.salary) : null,
        contract_end_date: formData.contract_end_date || null,
        arl_risk_level_id: formData.arl_risk_level_id || null,
        created_by: user.id,
      }

      console.log("[v0] Saving employee:", employeeData)

      if (employee) {
        const { created_by, ...updateData } = employeeData
        const { error } = await supabase.from("employees").update(updateData).eq("id", employee.id)

        if (error) throw error
        toast.success("Empleado actualizado correctamente")
      } else {
        const { error } = await supabase.from("employees").insert([employeeData])

        if (error) throw error
        toast.success("Empleado registrado correctamente")
      }

      onClose()
    } catch (error: any) {
      console.error("[v0] Error saving employee:", error)
      toast.error(`Error: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{employee ? "Editar" : "Nuevo"} Empleado</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Información Básica */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold border-b pb-2">Información Personal</h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="employee_code">Código de Empleado</Label>
                <Input
                  id="employee_code"
                  value={formData.employee_code}
                  onChange={(e) => setFormData({ ...formData, employee_code: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="first_name">Nombres *</Label>
                <Input
                  id="first_name"
                  value={formData.first_name}
                  onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="last_name">Apellidos *</Label>
                <Input
                  id="last_name"
                  value={formData.last_name}
                  onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="tax_id">Documento de Identidad *</Label>
                <Input
                  id="tax_id"
                  value={formData.tax_id}
                  onChange={(e) => setFormData({ ...formData, tax_id: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Correo Electrónico *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Teléfono</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="date_of_birth">Fecha de Nacimiento</Label>
                <Input
                  id="date_of_birth"
                  type="date"
                  value={formData.date_of_birth}
                  onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
                />
              </div>
            </div>
          </div>

          {/* Información Laboral */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold border-b pb-2">Información Laboral</h3>
            <div className="grid grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="position">Cargo *</Label>
                <Input
                  id="position"
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="department">Área/Departamento *</Label>
                <Input
                  id="department"
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contract_type">Tipo de Contrato *</Label>
                <Select
                  value={formData.contract_type}
                  onValueChange={(value) => setFormData({ ...formData, contract_type: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="indefinite">Indefinido</SelectItem>
                    <SelectItem value="fixed_term">Término Fijo</SelectItem>
                    <SelectItem value="labor_services">Prestación de Servicios</SelectItem>
                    <SelectItem value="apprenticeship">Aprendizaje</SelectItem>
                    <SelectItem value="integral">Integral</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="work_schedule">Jornada Laboral</Label>
                <Input
                  id="work_schedule"
                  value={formData.work_schedule}
                  onChange={(e) => setFormData({ ...formData, work_schedule: e.target.value })}
                  placeholder="08:00-17:00"
                />
              </div>
            </div>

            <div className="grid grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="contract_start_date">Fecha de Ingreso *</Label>
                <Input
                  id="contract_start_date"
                  type="date"
                  value={formData.contract_start_date}
                  onChange={(e) => setFormData({ ...formData, contract_start_date: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contract_end_date">Fecha de Retiro</Label>
                <Input
                  id="contract_end_date"
                  type="date"
                  value={formData.contract_end_date}
                  onChange={(e) => setFormData({ ...formData, contract_end_date: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="salary">Salario Mensual *</Label>
                <Input
                  id="salary"
                  type="number"
                  step="1000"
                  value={formData.salary}
                  onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                  placeholder="0"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="salary_type">Tipo de Salario *</Label>
                <Select
                  value={formData.salary_type}
                  onValueChange={(value) => setFormData({ ...formData, salary_type: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="fixed">Fijo</SelectItem>
                    <SelectItem value="variable">Variable</SelectItem>
                    <SelectItem value="integral">Integral</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="transport_allowance"
                checked={formData.transport_allowance}
                onCheckedChange={(checked) => setFormData({ ...formData, transport_allowance: checked as boolean })}
              />
              <Label htmlFor="transport_allowance" className="cursor-pointer">
                Recibe auxilio de transporte
              </Label>
            </div>
          </div>

          {/* Seguridad Social y Nivel de Riesgo ARL */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold border-b pb-2">Seguridad Social y Riesgo Laboral</h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="eps_name">EPS</Label>
                <Input
                  id="eps_name"
                  value={formData.eps_name}
                  onChange={(e) => setFormData({ ...formData, eps_name: e.target.value })}
                  placeholder="Ej: Compensar"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="afp_name">AFP (Fondo de Pensiones)</Label>
                <Input
                  id="afp_name"
                  value={formData.afp_name}
                  onChange={(e) => setFormData({ ...formData, afp_name: e.target.value })}
                  placeholder="Ej: Porvenir"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="arl_risk_level_id">Nivel de Riesgo ARL *</Label>
                <Select
                  value={formData.arl_risk_level_id}
                  onValueChange={(value) => setFormData({ ...formData, arl_risk_level_id: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona nivel" />
                  </SelectTrigger>
                  <SelectContent>
                    {riskLevels.map((level) => (
                      <SelectItem key={level.id} value={level.id}>
                        Clase {level.class} - {level.description} ({(level.min_rate * 100).toFixed(3)}%)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="compensation_fund">Caja de Compensación</Label>
                <Input
                  id="compensation_fund"
                  value={formData.compensation_fund}
                  onChange={(e) => setFormData({ ...formData, compensation_fund: e.target.value })}
                  placeholder="Ej: Compensar"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="severance_fund">Fondo de Cesantías</Label>
                <Input
                  id="severance_fund"
                  value={formData.severance_fund}
                  onChange={(e) => setFormData({ ...formData, severance_fund: e.target.value })}
                  placeholder="Ej: Porvenir"
                />
              </div>
            </div>
          </div>

          {/* Dirección */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold border-b pb-2">Dirección</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2 col-span-2">
                <Label htmlFor="address">Dirección</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">Ciudad</Label>
                <Input
                  id="city"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="state">Departamento</Label>
                <Input
                  id="state"
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                />
              </div>
            </div>
          </div>

          {/* Información de Emergencia y Bancaria */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold border-b pb-2">Información Adicional</h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="emergency_contact">Contacto de Emergencia</Label>
                <Input
                  id="emergency_contact"
                  value={formData.emergency_contact}
                  onChange={(e) => setFormData({ ...formData, emergency_contact: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="emergency_phone">Teléfono de Emergencia</Label>
                <Input
                  id="emergency_phone"
                  value={formData.emergency_phone}
                  onChange={(e) => setFormData({ ...formData, emergency_phone: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bank_account">Cuenta Bancaria</Label>
                <Input
                  id="bank_account"
                  value={formData.bank_account}
                  onChange={(e) => setFormData({ ...formData, bank_account: e.target.value })}
                  placeholder="Banco - Número de cuenta"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notas</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={3}
            />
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
