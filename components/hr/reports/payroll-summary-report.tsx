"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Download, TrendingUp, Users, DollarSign, PieChart } from 'lucide-react'
import { createClient } from "@/lib/supabase/client"
import { useCurrencyFormat } from "@/hooks/use-currency-format"
import { toast } from "sonner"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

export function PayrollSummaryReport() {
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [summary, setSummary] = useState<any>(null)
  const [chartData, setChartData] = useState<any[]>([])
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
  }, [startDate, endDate])

  const loadReport = async () => {
    setLoading(true)
    try {
      const { data: periods, error } = await supabase
        .from("payroll_periods")
        .select("*")
        .gte("start_date", startDate)
        .lte("end_date", endDate)

      if (error) throw error

      const { data: payrolls, error: payrollError } = await supabase
        .from("payroll")
        .select("*")
        .in("period_id", periods?.map(p => p.id) || [])

      if (payrollError) throw payrollError

      // Calculate summary
      const totalEmployees = new Set(payrolls?.map(p => p.employee_id) || []).size
      const totalGross = payrolls?.reduce((sum, p) => sum + (p.gross_salary || 0), 0) || 0
      const totalDeductions = payrolls?.reduce((sum, p) => sum + (p.total_deductions || 0), 0) || 0
      const totalNet = payrolls?.reduce((sum, p) => sum + (p.net_salary || 0), 0) || 0
      const totalEmployerContributions = payrolls?.reduce((sum, p) => sum + (p.total_employer_contributions || 0), 0) || 0
      const totalProvisioned = payrolls?.reduce((sum, p) => sum + (p.total_provisions || 0), 0) || 0
      const totalCost = payrolls?.reduce((sum, p) => sum + (p.total_cost || 0), 0) || 0

      setSummary({
        totalEmployees,
        totalGross,
        totalDeductions,
        totalNet,
        totalEmployerContributions,
        totalProvisioned,
        totalCost,
        periods: periods?.length || 0
      })

      // Prepare chart data
      const chartDataArray = periods?.map(period => ({
        name: period.period_name,
        bruto: period.total_gross || 0,
        neto: period.total_net || 0,
        aportes: period.total_employer_contributions || 0,
      })) || []

      setChartData(chartDataArray)

    } catch (error: any) {
      console.error("Error loading report:", error)
      toast.error("Error al cargar reporte")
    } finally {
      setLoading(false)
    }
  }

  const handleExport = () => {
    toast.info("Exportando reporte a Excel...")
    // TODO: Implement Excel export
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
            <Button onClick={handleExport}>
              <Download className="h-4 w-4 mr-2" />
              Exportar Excel
            </Button>
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="text-center py-12">Cargando reporte...</div>
      ) : summary ? (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Empleados</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{summary.totalEmployees}</div>
                <p className="text-xs text-muted-foreground">
                  En {summary.periods} período(s)
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Salario Bruto</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatAmount(summary.totalGross)}</div>
                <p className="text-xs text-muted-foreground">
                  Total devengado
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Salario Neto</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatAmount(summary.totalNet)}</div>
                <p className="text-xs text-muted-foreground">
                  Después de deducciones
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Costo Total</CardTitle>
                <PieChart className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatAmount(summary.totalCost)}</div>
                <p className="text-xs text-muted-foreground">
                  Incluye aportes y provisiones
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Comparativo por Período</CardTitle>
              <CardDescription>Salario bruto, neto y aportes patronales</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="bruto" fill="#3b82f6" name="Salario Bruto" />
                  <Bar dataKey="neto" fill="#10b981" name="Salario Neto" />
                  <Bar dataKey="aportes" fill="#f59e0b" name="Aportes Patronales" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle>Deducciones</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatAmount(summary.totalDeductions)}</div>
                <p className="text-sm text-muted-foreground mt-2">
                  Salud, pensión, retención y préstamos
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Aportes Patronales</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatAmount(summary.totalEmployerContributions)}</div>
                <p className="text-sm text-muted-foreground mt-2">
                  Salud, pensión, ARL, caja, ICBF, SENA
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Provisiones</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatAmount(summary.totalProvisioned)}</div>
                <p className="text-sm text-muted-foreground mt-2">
                  Cesantías, prima, vacaciones
                </p>
              </CardContent>
            </Card>
          </div>
        </>
      ) : null}
    </div>
  )
}
