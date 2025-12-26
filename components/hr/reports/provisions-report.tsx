"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Download, TrendingUp } from 'lucide-react'
import { createClient } from "@/lib/supabase/client"
import { useCurrencyFormat } from "@/hooks/use-currency-format"
import { toast } from "sonner"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

export function ProvisionsReport() {
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [summary, setSummary] = useState<any>(null)
  const [monthlyData, setMonthlyData] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const supabase = createClient()
  const { formatAmount } = useCurrencyFormat()

  useEffect(() => {
    const today = new Date()
    const firstDay = new Date(today.getFullYear(), 0, 1) // Start of year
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
        .select("*")
        .gte("start_date", startDate)
        .lte("end_date", endDate)
        .order("start_date")

      if (periodsError) throw periodsError

      const { data: payrolls, error } = await supabase
        .from("payroll")
        .select("*")
        .in("period_id", periods?.map(p => p.id) || [])

      if (error) throw error

      // Calculate totals
      const totalSeverance = payrolls?.reduce((sum, p) => sum + (p.severance || 0), 0) || 0
      const totalSeveranceInterest = payrolls?.reduce((sum, p) => sum + (p.severance_interest || 0), 0) || 0
      const totalBonus = payrolls?.reduce((sum, p) => sum + (p.bonus || 0), 0) || 0
      const totalVacation = payrolls?.reduce((sum, p) => sum + (p.vacation || 0), 0) || 0
      const totalProvisions = totalSeverance + totalSeveranceInterest + totalBonus + totalVacation

      setSummary({
        totalSeverance,
        totalSeveranceInterest,
        totalBonus,
        totalVacation,
        totalProvisions
      })

      // Monthly data
      const monthly = periods?.map(period => {
        const periodPayrolls = payrolls?.filter(p => p.period_id === period.id) || []
        return {
          name: period.period_name,
          cesantias: periodPayrolls.reduce((sum, p) => sum + (p.severance || 0), 0),
          intereses: periodPayrolls.reduce((sum, p) => sum + (p.severance_interest || 0), 0),
          prima: periodPayrolls.reduce((sum, p) => sum + (p.bonus || 0), 0),
          vacaciones: periodPayrolls.reduce((sum, p) => sum + (p.vacation || 0), 0),
        }
      }) || []

      setMonthlyData(monthly)

    } catch (error: any) {
      console.error("Error loading provisions report:", error)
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
        <>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Provisiones</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatAmount(summary.totalProvisions)}</div>
              <p className="text-xs text-muted-foreground">
                Acumulado del período
              </p>
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Cesantías</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-xl font-bold">{formatAmount(summary.totalSeverance)}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Intereses Cesantías</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-xl font-bold">{formatAmount(summary.totalSeveranceInterest)}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Prima</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-xl font-bold">{formatAmount(summary.totalBonus)}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Vacaciones</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-xl font-bold">{formatAmount(summary.totalVacation)}</div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Provisiones Mes a Mes</CardTitle>
              <CardDescription>Acumulación mensual de prestaciones sociales</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-8">Cargando...</div>
              ) : (
                <ResponsiveContainer width="100%" height={350}>
                  <BarChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="cesantias" stackId="a" fill="#3b82f6" name="Cesantías" />
                    <Bar dataKey="intereses" stackId="a" fill="#10b981" name="Intereses" />
                    <Bar dataKey="prima" stackId="a" fill="#f59e0b" name="Prima" />
                    <Bar dataKey="vacaciones" stackId="a" fill="#8b5cf6" name="Vacaciones" />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
