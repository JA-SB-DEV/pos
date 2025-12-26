"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Download, TrendingUp, TrendingDown, DollarSign, Percent } from 'lucide-react'
import { useCurrencyFormat } from "@/hooks/use-currency-format"
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export function ProfitabilityReport() {
  const [period, setPeriod] = useState("month")
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalCosts: 0,
    grossProfit: 0,
    netProfit: 0,
    profitMargin: 0,
  })
  const [chartData, setChartData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()
  const { formatCOP } = useCurrencyFormat()

  useEffect(() => {
    loadProfitabilityData()
  }, [period])

  const loadProfitabilityData = async () => {
    try {
      const now = new Date()
      let startDate: Date

      if (period === "month") {
        startDate = new Date(now.getFullYear(), now.getMonth(), 1)
      } else if (period === "quarter") {
        const quarter = Math.floor(now.getMonth() / 3)
        startDate = new Date(now.getFullYear(), quarter * 3, 1)
      } else {
        startDate = new Date(now.getFullYear(), 0, 1)
      }

      // Cargar ingresos (facturas pagadas)
      const { data: invoices } = await supabase
        .from("sales_invoices")
        .select("total_amount, created_at")
        .gte("created_at", startDate.toISOString())
        .eq("payment_status", "paid")

      const totalRevenue = invoices?.reduce((sum, inv) => sum + (inv.total_amount || 0), 0) || 0

      // Cargar costos (gastos + costos de productos vendidos)
      const { data: expenses } = await supabase
        .from("expenses")
        .select("amount, payment_date")
        .gte("payment_date", startDate.toISOString())

      const totalExpenses = expenses?.reduce((sum, exp) => sum + (exp.amount || 0), 0) || 0

      // Cargar costos de productos vendidos
      const { data: invoiceItems } = await supabase
        .from("sales_invoice_items")
        .select(`
          quantity,
          products(cost_price)
        `)

      const productCosts = invoiceItems?.reduce((sum, item) => {
        const cost = (item.products?.cost_price || 0) * item.quantity
        return sum + cost
      }, 0) || 0

      const totalCosts = totalExpenses + productCosts
      const grossProfit = totalRevenue - productCosts
      const netProfit = totalRevenue - totalCosts
      const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0

      setStats({
        totalRevenue,
        totalCosts,
        grossProfit,
        netProfit,
        profitMargin,
      })

      // Generar datos para gráfica mensual
      const monthlyData = []
      for (let i = 5; i >= 0; i--) {
        const month = new Date(now.getFullYear(), now.getMonth() - i, 1)
        const nextMonth = new Date(now.getFullYear(), now.getMonth() - i + 1, 1)

        const monthInvoices = invoices?.filter(
          (inv) => new Date(inv.created_at) >= month && new Date(inv.created_at) < nextMonth
        )
        const monthExpenses = expenses?.filter(
          (exp) => new Date(exp.payment_date) >= month && new Date(exp.payment_date) < nextMonth
        )

        const revenue = monthInvoices?.reduce((sum, inv) => sum + inv.total_amount, 0) || 0
        const costs = monthExpenses?.reduce((sum, exp) => sum + exp.amount, 0) || 0

        monthlyData.push({
          month: month.toLocaleDateString("es-CO", { month: "short" }),
          ingresos: revenue,
          costos: costs,
          utilidad: revenue - costs,
        })
      }

      setChartData(monthlyData)
    } catch (error) {
      console.error("Error loading profitability data:", error)
    } finally {
      setLoading(false)
    }
  }

  const exportToExcel = () => {
    const data = chartData.map((row) => ({
      Mes: row.month,
      Ingresos: row.ingresos,
      Costos: row.costos,
      Utilidad: row.utilidad,
    }))

    const csv = [
      Object.keys(data[0]).join(","),
      ...data.map((row) => Object.values(row).join(",")),
    ].join("\n")

    const blob = new Blob([csv], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `reporte_rentabilidad_${period}.csv`
    a.click()
  }

  if (loading) {
    return <div className="text-center py-8">Cargando reporte de rentabilidad...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Select value={period} onValueChange={setPeriod}>
          <SelectTrigger className="w-[180px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="month">Este Mes</SelectItem>
            <SelectItem value="quarter">Este Trimestre</SelectItem>
            <SelectItem value="year">Este Año</SelectItem>
          </SelectContent>
        </Select>

        <Button onClick={exportToExcel} variant="outline">
          <Download className="mr-2 h-4 w-4" />
          Exportar
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ingresos Totales</CardTitle>
            <DollarSign className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCOP(stats.totalRevenue)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Costos Totales</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCOP(stats.totalCosts)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Utilidad Bruta</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCOP(stats.grossProfit)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Utilidad Neta</CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCOP(stats.netProfit)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Margen de Utilidad</CardTitle>
            <Percent className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.profitMargin.toFixed(1)}%</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Tendencia de Ingresos vs Costos</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value: number) => formatCOP(value)} />
                <Legend />
                <Line type="monotone" dataKey="ingresos" stroke="#10b981" strokeWidth={2} name="Ingresos" />
                <Line type="monotone" dataKey="costos" stroke="#ef4444" strokeWidth={2} name="Costos" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Utilidad Mensual</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value: number) => formatCOP(value)} />
                <Legend />
                <Bar dataKey="utilidad" fill="#8b5cf6" name="Utilidad" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
