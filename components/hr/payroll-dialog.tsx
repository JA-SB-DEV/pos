"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"
import { Card, CardContent } from "@/components/ui/card"

interface PayrollDialogProps {
  open: boolean
  onClose: () => void
  payroll?: any
}

export function PayrollDialog({ open, onClose, payroll }: PayrollDialogProps) {
  const [formData, setFormData] = useState({
    payroll_number: "",
    employee_id: "",
    period_start: "",
    period_end: "",
    payment_date: new Date().toISOString().split("T")[0],
    gross_salary: "",
    bonuses: "0",
    deductions: "0",
    net_salary: "",
    payment_method: "bank_transfer",
    status: "draft",
    notes: "",
  })
  const [employees, setEmployees] = useState<any[]>([])
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    if (open) {
      loadEmployees()
      if (payroll) {
        setFormData({
          payroll_number: payroll.payroll_number || "",
          employee_id: payroll.employee_id || "",
          period_start: payroll.period_start || "",
          period_end: payroll.period_end || "",
          payment_date: payroll.payment_date || new Date().toISOString().split("T")[0],
          gross_salary: payroll.gross_salary?.toString() || "",
          bonuses: payroll.bonuses?.toString() || "0",
          deductions: payroll.deductions?.toString() || "0",
          net_salary: payroll.net_salary?.toString() || "",
          payment_method: payroll.payment_method || "bank_transfer",
          status: payroll.status || "draft",
          notes: payroll.notes || "",
        })
      } else {
        generatePayrollNumber()
        const now = new Date()
        const firstDay = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split("T")[0]
        const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split("T")[0]
        setFormData((prev) => ({ ...prev, period_start: firstDay, period_end: lastDay }))
      }
    }
  }, [open, payroll])

  const loadEmployees = async () => {
    const { data } = await supabase.from("employees").select("*").eq("status", "active").order("first_name")
    setEmployees(data || [])
  }

  const generatePayrollNumber = async () => {
    const { count } = await supabase.from("payroll").select("*", { count: "exact", head: true })

    const nextNumber = (count || 0) + 1
    const year = new Date().getFullYear()
    const month = (new Date().getMonth() + 1).toString().padStart(2, "0")
    setFormData((prev) => ({
      ...prev,
      payroll_number: `PAY-${year}${month}-${nextNumber.toString().padStart(4, "0")}`,
    }))
  }

  const handleEmployeeChange = (employeeId: string) => {
    const employee = employees.find((e) => e.id === employeeId)
    setSelectedEmployee(employee)

    if (employee && employee.salary) {
      setFormData((prev) => ({
        ...prev,
        employee_id: employeeId,
        gross_salary: employee.salary.toString(),
      }))
      calculateNetSalary(employee.salary.toString(), formData.bonuses, formData.deductions)
    } else {
      setFormData((prev) => ({ ...prev, employee_id: employeeId }))
    }
  }

  const calculateNetSalary = (gross: string, bonuses: string, deductions: string) => {
    const grossAmount = Number.parseFloat(gross) || 0
    const bonusesAmount = Number.parseFloat(bonuses) || 0
    const deductionsAmount = Number.parseFloat(deductions) || 0
    const netAmount = grossAmount + bonusesAmount - deductionsAmount

    setFormData((prev) => ({
      ...prev,
      gross_salary: gross,
      bonuses,
      deductions,
      net_salary: netAmount.toString(),
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error("No autenticado")

      const payrollData = {
        payroll_number: formData.payroll_number,
        employee_id: formData.employee_id,
        period_start: formData.period_start,
        period_end: formData.period_end,
        payment_date: formData.payment_date,
        gross_salary: Number.parseFloat(formData.gross_salary),
        bonuses: Number.parseFloat(formData.bonuses),
        deductions: Number.parseFloat(formData.deductions),
        net_salary: Number.parseFloat(formData.net_salary),
        payment_method: formData.payment_method,
        status: formData.status,
        notes: formData.notes,
        created_by: user.id,
      }

      console.log("[v0] Saving payroll:", payrollData)

      if (payroll) {
        const { error } = await supabase.from("payroll").update(payrollData).eq("id", payroll.id)

        if (error) throw error
        toast.success("Nómina actualizada correctamente")
      } else {
        const { error } = await supabase.from("payroll").insert([payrollData])

        if (error) throw error
        toast.success("Nómina creada correctamente")
      }

      onClose()
    } catch (error: any) {
      console.error("[v0] Error saving payroll:", error)
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    }).format(value)
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{payroll ? "Editar" : "Nueva"} Nómina</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Información del Empleado */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Seleccionar Empleado</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2 col-span-2">
                <Label htmlFor="employee_id">Empleado *</Label>
                <Select value={formData.employee_id} onValueChange={handleEmployeeChange} disabled={!!payroll}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar empleado" />
                  </SelectTrigger>
                  <SelectContent>
                    {employees.map((emp) => (
                      <SelectItem key={emp.id} value={emp.id}>
                        {emp.employee_code} - {emp.first_name} {emp.last_name} - {emp.position}
                        {emp.salary && ` (${formatCurrency(emp.salary)})`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedEmployee && (
                <Card className="col-span-2 bg-muted">
                  <CardContent className="pt-4">
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <span className="font-semibold">Cargo:</span> {selectedEmployee.position}
                      </div>
                      <div>
                        <span className="font-semibold">Departamento:</span> {selectedEmployee.department}
                      </div>
                      <div>
                        <span className="font-semibold">Salario Base:</span>{" "}
                        {formatCurrency(selectedEmployee.salary || 0)}
                      </div>
                      <div>
                        <span className="font-semibold">Tipo:</span>{" "}
                        {selectedEmployee.employment_type === "full_time"
                          ? "Tiempo completo"
                          : selectedEmployee.employment_type}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>

          {/* Período y Pago */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Período de Pago</h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="period_start">Inicio del Período *</Label>
                <Input
                  id="period_start"
                  type="date"
                  value={formData.period_start}
                  onChange={(e) => setFormData({ ...formData, period_start: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="period_end">Fin del Período *</Label>
                <Input
                  id="period_end"
                  type="date"
                  value={formData.period_end}
                  onChange={(e) => setFormData({ ...formData, period_end: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="payment_date">Fecha de Pago *</Label>
                <Input
                  id="payment_date"
                  type="date"
                  value={formData.payment_date}
                  onChange={(e) => setFormData({ ...formData, payment_date: e.target.value })}
                  required
                />
              </div>
            </div>
          </div>

          {/* Cálculo de Salario */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Detalles de Pago</h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="gross_salary">Salario Bruto *</Label>
                <Input
                  id="gross_salary"
                  type="number"
                  step="1000"
                  value={formData.gross_salary}
                  onChange={(e) => calculateNetSalary(e.target.value, formData.bonuses, formData.deductions)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bonuses">Bonificaciones</Label>
                <Input
                  id="bonuses"
                  type="number"
                  step="1000"
                  value={formData.bonuses}
                  onChange={(e) => calculateNetSalary(formData.gross_salary, e.target.value, formData.deductions)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="deductions">Deducciones</Label>
                <Input
                  id="deductions"
                  type="number"
                  step="1000"
                  value={formData.deductions}
                  onChange={(e) => calculateNetSalary(formData.gross_salary, formData.bonuses, e.target.value)}
                />
              </div>
            </div>

            <Card className="bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800">
              <CardContent className="pt-4">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold">Salario Neto:</span>
                  <span className="text-2xl font-bold text-green-700 dark:text-green-400">
                    {formatCurrency(Number.parseFloat(formData.net_salary) || 0)}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-2">Salario Bruto + Bonificaciones - Deducciones</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="payment_method">Método de Pago *</Label>
              <Select
                value={formData.payment_method}
                onValueChange={(value) => setFormData({ ...formData, payment_method: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bank_transfer">Transferencia bancaria</SelectItem>
                  <SelectItem value="direct_deposit">Depósito directo</SelectItem>
                  <SelectItem value="cash">Efectivo</SelectItem>
                  <SelectItem value="check">Cheque</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Estado</Label>
              <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Borrador</SelectItem>
                  <SelectItem value="processed">Procesado</SelectItem>
                  <SelectItem value="paid">Pagado</SelectItem>
                  <SelectItem value="cancelled">Cancelado</SelectItem>
                </SelectContent>
              </Select>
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
            <Button type="submit" disabled={loading || !formData.employee_id}>
              {loading ? "Guardando..." : "Guardar"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
