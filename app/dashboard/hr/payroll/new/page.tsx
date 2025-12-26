"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Calculator, Save, Users, Calendar, DollarSign, Loader2 } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"
import Link from "next/link"
import { useCurrencyFormat } from "@/hooks/use-currency-format"

export default function NewPayrollPeriodPage() {
  const router = useRouter()
  const supabase = createClient()
  const { formatCOP } = useCurrencyFormat()

  const [loading, setLoading] = useState(false)
  const [calculating, setCalculating] = useState(false)
  const [employees, setEmployees] = useState<any[]>([])
  const [calculatedPayroll, setCalculatedPayroll] = useState<any[]>([])

  const [formData, setFormData] = useState({
    periodName: "",
    periodType: "monthly",
    startDate: "",
    endDate: "",
    paymentDate: "",
  })

  // Colombian payroll constants (2024)
  const SMMLV = 1300000 // Salario Mínimo 2024
  const TRANSPORT_ALLOWANCE = 162000 // Auxilio de transporte 2024
  const HEALTH_RATE = 0.04 // 4% empleado
  const PENSION_RATE = 0.04 // 4% empleado
  const SOLIDARITY_FUND_THRESHOLD = 4 // > 4 SMMLV

  useEffect(() => {
    loadEmployees()
    setDefaultDates()
  }, [])

  const setDefaultDates = () => {
    const now = new Date()
    const year = now.getFullYear()
    const month = now.getMonth()

    // Default to current month
    const startDate = new Date(year, month, 1).toISOString().split("T")[0]
    const endDate = new Date(year, month + 1, 0).toISOString().split("T")[0]
    const paymentDate = new Date(year, month + 1, 5).toISOString().split("T")[0]

    const monthNames = [
      "Enero",
      "Febrero",
      "Marzo",
      "Abril",
      "Mayo",
      "Junio",
      "Julio",
      "Agosto",
      "Septiembre",
      "Octubre",
      "Noviembre",
      "Diciembre",
    ]

    setFormData({
      periodName: `Nómina ${monthNames[month]} ${year}`,
      periodType: "monthly",
      startDate,
      endDate,
      paymentDate,
    })
  }

  const loadEmployees = async () => {
    try {
      const { data, error } = await supabase.from("employees").select("*").eq("status", "active").order("last_name")

      if (error) throw error
      setEmployees(data || [])
    } catch (error) {
      console.error("Error loading employees:", error)
      toast.error("Error al cargar empleados")
    }
  }

  const calculatePayroll = async () => {
    if (employees.length === 0) {
      toast.error("No hay empleados activos para calcular")
      return
    }

    setCalculating(true)

    try {
      const payrollResults = employees.map((emp) => {
        const baseSalary = Number(emp.salary) || 0

        // Auxilio de transporte (solo si gana <= 2 SMMLV)
        const transportAllowance = baseSalary <= SMMLV * 2 ? TRANSPORT_ALLOWANCE : 0

        // Base para aportes (sin auxilio de transporte)
        const contributionBase = baseSalary

        // Deducciones obligatorias
        const healthDeduction = contributionBase * HEALTH_RATE
        const pensionDeduction = contributionBase * PENSION_RATE

        // Fondo de solidaridad (si gana > 4 SMMLV)
        const solidarityFund = baseSalary > SMMLV * SOLIDARITY_FUND_THRESHOLD ? contributionBase * 0.01 : 0

        // Total devengado
        const grossSalary = baseSalary + transportAllowance

        // Total deducciones
        const totalDeductions = healthDeduction + pensionDeduction + solidarityFund

        // Neto a pagar
        const netSalary = grossSalary - totalDeductions

        // Provisiones (causadas por el empleador)
        const severanceBase = grossSalary // Incluye auxilio de transporte
        const severance = severanceBase * (1 / 12) // Cesantías
        const severanceInterest = severance * 0.12 // Intereses cesantías
        const bonus = baseSalary / 12 // Prima
        const vacation = baseSalary * (15 / 360) // Vacaciones

        return {
          employee_id: emp.id,
          employee_code: emp.employee_code,
          employee_name: `${emp.first_name} ${emp.last_name}`,
          position: emp.position,
          department: emp.department,
          base_salary: baseSalary,
          transport_allowance: transportAllowance,
          gross_salary: grossSalary,
          health_contribution: healthDeduction,
          pension_contribution: pensionDeduction,
          solidarity_fund: solidarityFund,
          total_deductions: totalDeductions,
          net_salary: netSalary,
          // Provisiones
          severance,
          severance_interest: severanceInterest,
          bonus,
          vacation,
          total_provisions: severance + severanceInterest + bonus + vacation,
        }
      })

      setCalculatedPayroll(payrollResults)
      toast.success(`Nómina calculada para ${payrollResults.length} empleados`)
    } catch (error) {
      console.error("Error calculating payroll:", error)
      toast.error("Error al calcular la nómina")
    } finally {
      setCalculating(false)
    }
  }

  const savePayroll = async () => {
    if (calculatedPayroll.length === 0) {
      toast.error("Primero debes calcular la nómina")
      return
    }

    if (!formData.periodName || !formData.startDate || !formData.endDate || !formData.paymentDate) {
      toast.error("Completa todos los campos del período")
      return
    }

    setLoading(true)

    try {
      // Calculate totals
      const totalGross = calculatedPayroll.reduce((sum, p) => sum + p.gross_salary, 0)
      const totalDeductions = calculatedPayroll.reduce((sum, p) => sum + p.total_deductions, 0)
      const totalNet = calculatedPayroll.reduce((sum, p) => sum + p.net_salary, 0)

      // Create period
      const { data: period, error: periodError } = await supabase
        .from("payroll_periods")
        .insert({
          period_name: formData.periodName,
          period_type: formData.periodType,
          start_date: formData.startDate,
          end_date: formData.endDate,
          payment_date: formData.paymentDate,
          status: "draft",
          total_employees: calculatedPayroll.length,
          total_gross: totalGross,
          total_deductions: totalDeductions,
          total_net: totalNet,
        })
        .select()
        .single()

      if (periodError) throw periodError

      // Save individual payroll records
      const payrollRecords = calculatedPayroll.map((p) => ({
        period_id: period.id,
        employee_id: p.employee_id,
        base_salary: p.base_salary,
        transport_allowance: p.transport_allowance,
        gross_salary: p.gross_salary,
        health_contribution: p.health_contribution,
        pension_contribution: p.pension_contribution,
        solidarity_fund: p.solidarity_fund,
        total_deductions: p.total_deductions,
        net_salary: p.net_salary,
        severance: p.severance,
        severance_interest: p.severance_interest,
        bonus: p.bonus,
        vacation: p.vacation,
        status: "calculated",
      }))

      const { error: recordsError } = await supabase.from("payroll").insert(payrollRecords)

      if (recordsError) throw recordsError

      toast.success("Nómina guardada correctamente")
      router.push("/dashboard/hr/payroll")
    } catch (error: any) {
      console.error("Error saving payroll:", error)
      toast.error(error.message || "Error al guardar la nómina")
    } finally {
      setLoading(false)
    }
  }

  const totalGross = calculatedPayroll.reduce((sum, p) => sum + p.gross_salary, 0)
  const totalDeductions = calculatedPayroll.reduce((sum, p) => sum + p.total_deductions, 0)
  const totalNet = calculatedPayroll.reduce((sum, p) => sum + p.net_salary, 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" asChild>
          <Link href="/dashboard/hr/payroll">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Nuevo Período de Nómina</h1>
          <p className="text-muted-foreground">Calcula y genera la nómina para tus empleados</p>
        </div>
      </div>

      {/* Period Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Configuración del Período
          </CardTitle>
          <CardDescription>Define el período de pago para esta nómina</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            <div className="space-y-2">
              <Label>Nombre del Período</Label>
              <Input
                value={formData.periodName}
                onChange={(e) => setFormData({ ...formData, periodName: e.target.value })}
                placeholder="Ej: Nómina Noviembre 2024"
              />
            </div>
            <div className="space-y-2">
              <Label>Tipo de Período</Label>
              <Select
                value={formData.periodType}
                onValueChange={(value) => setFormData({ ...formData, periodType: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="monthly">Mensual</SelectItem>
                  <SelectItem value="biweekly">Quincenal</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Fecha Inicio</Label>
              <Input
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Fecha Fin</Label>
              <Input
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Fecha de Pago</Label>
              <Input
                type="date"
                value={formData.paymentDate}
                onChange={(e) => setFormData({ ...formData, paymentDate: e.target.value })}
              />
            </div>
          </div>

          <div className="flex justify-end mt-6">
            <Button onClick={calculatePayroll} disabled={calculating || employees.length === 0}>
              {calculating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Calculando...
                </>
              ) : (
                <>
                  <Calculator className="mr-2 h-4 w-4" />
                  Calcular Nómina ({employees.length} empleados)
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      {calculatedPayroll.length > 0 && (
        <div className="grid gap-4 md:grid-cols-4">
          <Card className="border-l-4 border-l-blue-500">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Empleados</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-blue-600" />
                <span className="text-2xl font-bold">{calculatedPayroll.length}</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Devengado</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{formatCOP(totalGross)}</div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-red-500">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Deducciones</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{formatCOP(totalDeductions)}</div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-purple-500">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Neto a Pagar</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">{formatCOP(totalNet)}</div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Payroll Details Table */}
      {calculatedPayroll.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Detalle de Nómina
            </CardTitle>
            <CardDescription>Revisa el cálculo individual de cada empleado</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left p-3">Empleado</th>
                    <th className="text-left p-3">Cargo</th>
                    <th className="text-right p-3">Salario Base</th>
                    <th className="text-right p-3">Aux. Transporte</th>
                    <th className="text-right p-3">Total Devengado</th>
                    <th className="text-right p-3">Salud (4%)</th>
                    <th className="text-right p-3">Pensión (4%)</th>
                    <th className="text-right p-3">F. Solidaridad</th>
                    <th className="text-right p-3">Total Deduc.</th>
                    <th className="text-right p-3 font-bold">Neto a Pagar</th>
                  </tr>
                </thead>
                <tbody>
                  {calculatedPayroll.map((item, index) => (
                    <tr key={item.employee_id} className={index % 2 === 0 ? "bg-white" : "bg-muted/20"}>
                      <td className="p-3">
                        <div>
                          <p className="font-medium">{item.employee_name}</p>
                          <p className="text-xs text-muted-foreground">{item.employee_code}</p>
                        </div>
                      </td>
                      <td className="p-3">
                        <div>
                          <p>{item.position}</p>
                          <p className="text-xs text-muted-foreground">{item.department}</p>
                        </div>
                      </td>
                      <td className="text-right p-3">{formatCOP(item.base_salary)}</td>
                      <td className="text-right p-3">{formatCOP(item.transport_allowance)}</td>
                      <td className="text-right p-3 text-green-600 font-medium">{formatCOP(item.gross_salary)}</td>
                      <td className="text-right p-3 text-red-600">{formatCOP(item.health_contribution)}</td>
                      <td className="text-right p-3 text-red-600">{formatCOP(item.pension_contribution)}</td>
                      <td className="text-right p-3 text-red-600">{formatCOP(item.solidarity_fund)}</td>
                      <td className="text-right p-3 text-red-600 font-medium">{formatCOP(item.total_deductions)}</td>
                      <td className="text-right p-3 font-bold text-purple-600">{formatCOP(item.net_salary)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 bg-muted font-bold">
                    <td colSpan={4} className="p-3 text-right">
                      TOTALES:
                    </td>
                    <td className="text-right p-3 text-green-600">{formatCOP(totalGross)}</td>
                    <td className="text-right p-3 text-red-600">
                      {formatCOP(calculatedPayroll.reduce((sum, p) => sum + p.health_contribution, 0))}
                    </td>
                    <td className="text-right p-3 text-red-600">
                      {formatCOP(calculatedPayroll.reduce((sum, p) => sum + p.pension_contribution, 0))}
                    </td>
                    <td className="text-right p-3 text-red-600">
                      {formatCOP(calculatedPayroll.reduce((sum, p) => sum + p.solidarity_fund, 0))}
                    </td>
                    <td className="text-right p-3 text-red-600">{formatCOP(totalDeductions)}</td>
                    <td className="text-right p-3 text-purple-600">{formatCOP(totalNet)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="flex justify-end gap-4 mt-6 pt-6 border-t">
              <Button variant="outline" asChild>
                <Link href="/dashboard/hr/payroll">Cancelar</Link>
              </Button>
              <Button onClick={savePayroll} disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Guardando...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    Guardar Nómina
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Help Card */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-blue-800">¿Cómo funciona el cálculo de nómina?</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-blue-700 space-y-2">
          <p>
            <strong>Auxilio de Transporte:</strong> Se aplica solo a empleados que ganan hasta 2 SMMLV ($
            {formatCOP(SMMLV * 2)})
          </p>
          <p>
            <strong>Salud (4%):</strong> Se descuenta sobre el salario base (sin auxilio de transporte)
          </p>
          <p>
            <strong>Pensión (4%):</strong> Se descuenta sobre el salario base (sin auxilio de transporte)
          </p>
          <p>
            <strong>Fondo de Solidaridad (1%):</strong> Aplica solo para salarios mayores a 4 SMMLV ($
            {formatCOP(SMMLV * 4)})
          </p>
          <p className="pt-2 border-t border-blue-200">
            <strong>Valores 2024:</strong> SMMLV = ${formatCOP(SMMLV)} | Aux. Transporte = $
            {formatCOP(TRANSPORT_ALLOWANCE)}
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
