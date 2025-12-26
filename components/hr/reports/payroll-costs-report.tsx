"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Download } from 'lucide-react'
import { createClient } from "@/lib/supabase/client"
import { useCurrencyFormat } from "@/hooks/use-currency-format"
import { toast } from "sonner"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export function PayrollCostsReport() {
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [groupBy, setGroupBy] = useState("employee")
  const [costs, setCosts] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const supabase = createClient()
  const { formatAmount } = useCurrencyFormat()

  useEffect(() => {
    const today = new Date()
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1)
    const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0)
    
    setStartDate(firstDay.toISOString().split('T')[0])
    setEndDate(lastDay.toISOString().split('T')[0])
  }, [])

  useEffect(() => {
    if (startDate && endDate) {
      loadReport()
    }
  }, [startDate, endDate, groupBy])

  const loadReport = async () => {
    setLoading(true)
    try {
      const { data: periods, error: periodsError } = await supabase
        .from("payroll_periods")
        .select("id")
        .gte("start_date", startDate)
        .lte("end_date", endDate)

      if (periodsError) throw periodsError

      const periodIds = periods?.map(p => p.id) || []

      const { data: payrolls, error } = await supabase
        .from("payroll")
        .select(`
          *,
          employee:employees(first_name, last_name, department, position)
        `)
        .in("period_id", periodIds)

      if (error) throw error

      // Group data
      const grouped = new Map()

      payrolls?.forEach(payroll => {
        let key = ""
        let label = ""

        if (groupBy === "employee") {
          key = payroll.employee_id
          label = `${payroll.employee?.first_name} ${payroll.employee?.last_name}`
        } else if (groupBy === "department") {
          key = payroll.employee?.department || "Sin departamento"
          label = key
        } else if (groupBy === "position") {
          key = payroll.employee?.position || "Sin cargo"
          label = key
        }

        if (!grouped.has(key)) {
          grouped.set(key, {
            label,
            count: 0,
            grossSalary: 0,
            deductions: 0,
            netSalary: 0,
            employerContributions: 0,
            provisions: 0,
            totalCost: 0,
          })
        }

        const item = grouped.get(key)
        item.count++
        item.grossSalary += payroll.gross_salary || 0
        item.deductions += payroll.total_deductions || 0
        item.netSalary += payroll.net_salary || 0
        item.employerContributions += payroll.total_employer_contributions || 0
        item.provisions += payroll.total_provisions || 0
        item.totalCost += payroll.total_cost || 0
      })

      const costsArray = Array.from(grouped.values())
        .sort((a, b) => b.totalCost - a.totalCost)

      setCosts(costsArray)

    } catch (error: any) {
      console.error("Error loading costs report:", error)
      toast.error("Error al cargar reporte")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 items-end">
            <div className="flex-1 space-y-2">
              <Label>Fecha Inicio</Label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div className="flex-1 space-y-2">
              <Label>Fecha Fin</Label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
            <div className="flex-1 space-y-2">
              <Label>Agrupar por</Label>
              <Select value={groupBy} onValueChange={setGroupBy}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="employee">Empleado</SelectItem>
                  <SelectItem value="department">Área</SelectItem>
                  <SelectItem value="position">Cargo</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button>
              <Download className="h-4 w-4 mr-2" />
              Exportar
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Costos Laborales por {
            groupBy === 'employee' ? 'Empleado' : 
            groupBy === 'department' ? 'Área' : 'Cargo'
          }</CardTitle>
          <CardDescription>
            Desglose completo de costos con aportes y provisiones
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">Cargando...</div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{groupBy === 'employee' ? 'Empleado' : groupBy === 'department' ? 'Área' : 'Cargo'}</TableHead>
                    {groupBy !== 'employee' && <TableHead>Empleados</TableHead>}
                    <TableHead>Bruto</TableHead>
                    <TableHead>Deducciones</TableHead>
                    <TableHead>Neto</TableHead>
                    <TableHead>Aportes</TableHead>
                    <TableHead>Provisiones</TableHead>
                    <TableHead>Costo Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {costs.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                        No hay datos para el período seleccionado
                      </TableCell>
                    </TableRow>
                  ) : (
                    costs.map((item, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{item.label}</TableCell>
                        {groupBy !== 'employee' && <TableCell>{item.count}</TableCell>}
                        <TableCell>{formatAmount(item.grossSalary)}</TableCell>
                        <TableCell>{formatAmount(item.deductions)}</TableCell>
                        <TableCell>{formatAmount(item.netSalary)}</TableCell>
                        <TableCell>{formatAmount(item.employerContributions)}</TableCell>
                        <TableCell>{formatAmount(item.provisions)}</TableCell>
                        <TableCell className="font-bold">{formatAmount(item.totalCost)}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
