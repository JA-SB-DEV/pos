"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Download, Shield } from 'lucide-react'
import { createClient } from "@/lib/supabase/client"
import { useCurrencyFormat } from "@/hooks/use-currency-format"
import { toast } from "sonner"
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6']

export function ARLCostsReport() {
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [chartData, setChartData] = useState<any[]>([])
  const [summary, setSummary] = useState<any>(null)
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
      const { data: periods, error: periodsError } = await supabase
        .from("payroll_periods")
        .select("id")
        .gte("start_date", startDate)
        .lte("end_date", endDate)

      if (periodsError) throw periodsError

      const { data: payrolls, error } = await supabase
        .from("payroll")
        .select(`
          *,
          employee:employees(arl_risk_level_id)
        `)
        .in("period_id", periods?.map(p => p.id) || [])

      if (error) throw error

      const { data: riskLevels } = await supabase
        .from("arl_risk_levels")
        .select("*")

      // Group by risk level
      const grouped = new Map()
      let totalARL = 0

      payrolls?.forEach(payroll => {
        const riskLevelId = payroll.employee?.arl_risk_level_id
        const arlCost = payroll.employer_arl || 0
        totalARL += arlCost

        if (!grouped.has(riskLevelId)) {
          const riskLevel = riskLevels?.find(r => r.id === riskLevelId)
          grouped.set(riskLevelId, {
            name: riskLevel ? `Clase ${riskLevel.class}` : 'Sin clasificar',
            value: 0,
            employees: 0
          })
        }

        const item = grouped.get(riskLevelId)
        item.value += arlCost
        item.employees++
      })

      const chartDataArray = Array.from(grouped.values())
      setChartData(chartDataArray)
      setSummary({ totalARL, totalEmployees: payrolls?.length || 0 })

    } catch (error: any) {
      console.error("Error loading ARL report:", error)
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
            <Button>
              <Download className="h-4 w-4 mr-2" />
              Exportar
            </Button>
          </div>
        </CardContent>
      </Card>

      {summary && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Costo Total ARL</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatAmount(summary.totalARL)}</div>
            <p className="text-xs text-muted-foreground">
              {summary.totalEmployees} empleados
            </p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Distribución de Costos ARL por Nivel de Riesgo</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">Cargando...</div>
          ) : chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={350}>
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => `${entry.name}: ${formatAmount(entry.value)}`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No hay datos para mostrar
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
