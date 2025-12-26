"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Area,
  AreaChart,
  PieChart,
  Pie,
  Cell,
  RadialBarChart,
  RadialBar,
} from "recharts"
import { useMemo } from "react"

interface DashboardChartsProps {
  invoices: Array<{ total_amount: number; invoice_date: string }>
  expenses: Array<{ amount: number; payment_date: string }>
}

const COLORS = {
  primary: "#3b82f6",
  success: "#10b981",
  danger: "#ef4444",
  warning: "#f59e0b",
  purple: "#8b5cf6",
  pink: "#ec4899",
  cyan: "#06b6d4",
  indigo: "#6366f1",
}

const PIE_COLORS = [COLORS.primary, COLORS.success, COLORS.warning, COLORS.purple, COLORS.pink]

export function DashboardCharts({ invoices, expenses }: DashboardChartsProps) {
  const chartData = useMemo(() => {
    const monthlyData = new Map<string, { month: string; ingresos: number; gastos: number; ganancia: number }>()

    invoices.forEach((invoice) => {
      const date = new Date(invoice.invoice_date)
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`
      const monthName = date.toLocaleDateString("es-CO", { month: "short", year: "numeric" })

      if (!monthlyData.has(monthKey)) {
        monthlyData.set(monthKey, { month: monthName, ingresos: 0, gastos: 0, ganancia: 0 })
      }

      const current = monthlyData.get(monthKey)!
      current.ingresos += invoice.total_amount || 0
    })

    expenses.forEach((expense) => {
      const date = new Date(expense.payment_date)
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`
      const monthName = date.toLocaleDateString("es-CO", { month: "short", year: "numeric" })

      if (!monthlyData.has(monthKey)) {
        monthlyData.set(monthKey, { month: monthName, ingresos: 0, gastos: 0, ganancia: 0 })
      }

      const current = monthlyData.get(monthKey)!
      current.gastos += expense.amount || 0
    })

    monthlyData.forEach((data) => {
      data.ganancia = data.ingresos - data.gastos
    })

    return Array.from(monthlyData.values()).sort((a, b) => {
      const [aMonth, aYear] = a.month.split(" ")
      const [bMonth, bYear] = b.month.split(" ")
      return aYear.localeCompare(bYear) || aMonth.localeCompare(bMonth)
    })
  }, [invoices, expenses])

  const summaryData = useMemo(() => {
    const totalIngresos = chartData.reduce((sum, d) => sum + d.ingresos, 0)
    const totalGastos = chartData.reduce((sum, d) => sum + d.gastos, 0)

    return [
      { name: "Ingresos", value: totalIngresos, fill: COLORS.success },
      { name: "Gastos", value: totalGastos, fill: COLORS.danger },
    ]
  }, [chartData])

  const performanceData = useMemo(() => {
    const totalIngresos = chartData.reduce((sum, d) => sum + d.ingresos, 0)
    const totalGastos = chartData.reduce((sum, d) => sum + d.gastos, 0)
    const margen = totalIngresos > 0 ? ((totalIngresos - totalGastos) / totalIngresos) * 100 : 0

    return [{ name: "Margen", value: Math.max(0, Math.min(100, margen)), fill: COLORS.primary }]
  }, [chartData])

  return (
    <div className="space-y-6">
      {/* Primera fila: Barras e Ingresos/Gastos acumulados */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-0 shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-semibold">Ingresos vs Gastos</CardTitle>
            <CardDescription>Comparación mensual de los últimos 6 meses</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                ingresos: { label: "Ingresos", color: COLORS.success },
                gastos: { label: "Gastos", color: COLORS.danger },
              }}
              className="h-[280px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} barGap={4}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted/30" vertical={false} />
                  <XAxis dataKey="month" className="text-xs" tickLine={false} axisLine={false} />
                  <YAxis
                    className="text-xs"
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => `$${(v / 1000000).toFixed(1)}M`}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="ingresos" fill={COLORS.success} name="Ingresos" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="gastos" fill={COLORS.danger} name="Gastos" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-semibold">Flujo Acumulado</CardTitle>
            <CardDescription>Tendencia de ingresos y gastos acumulados</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                ingresos: { label: "Ingresos", color: COLORS.success },
                gastos: { label: "Gastos", color: COLORS.danger },
              }}
              className="h-[280px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorIngresos" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={COLORS.success} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={COLORS.success} stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorGastos" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={COLORS.danger} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={COLORS.danger} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted/30" vertical={false} />
                  <XAxis dataKey="month" className="text-xs" tickLine={false} axisLine={false} />
                  <YAxis
                    className="text-xs"
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => `$${(v / 1000000).toFixed(1)}M`}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Area
                    type="monotone"
                    dataKey="ingresos"
                    stroke={COLORS.success}
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorIngresos)"
                  />
                  <Area
                    type="monotone"
                    dataKey="gastos"
                    stroke={COLORS.danger}
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorGastos)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* Segunda fila: Ganancia, Distribución y Margen */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="border-0 shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-semibold">Ganancia Neta</CardTitle>
            <CardDescription>Evolución mensual</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                ganancia: { label: "Ganancia", color: COLORS.primary },
              }}
              className="h-[220px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted/30" vertical={false} />
                  <XAxis dataKey="month" className="text-xs" tickLine={false} axisLine={false} />
                  <YAxis
                    className="text-xs"
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => `$${(v / 1000000).toFixed(1)}M`}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line
                    type="monotone"
                    dataKey="ganancia"
                    stroke={COLORS.primary}
                    strokeWidth={3}
                    dot={{ fill: COLORS.primary, r: 4, strokeWidth: 2, stroke: "#fff" }}
                    activeDot={{ r: 6, strokeWidth: 2, stroke: "#fff" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-semibold">Distribución</CardTitle>
            <CardDescription>Ingresos vs Gastos totales</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[220px] flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={summaryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                    strokeWidth={0}
                  >
                    {summaryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <ChartTooltip formatter={(value: number) => [`$${(value / 1000000).toFixed(2)}M`, ""]} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-6 mt-2">
              {summaryData.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.fill }} />
                  <span className="text-sm text-muted-foreground">{item.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-semibold">Margen de Ganancia</CardTitle>
            <CardDescription>Porcentaje del período</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[220px] flex items-center justify-center relative">
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart
                  cx="50%"
                  cy="50%"
                  innerRadius="60%"
                  outerRadius="90%"
                  barSize={12}
                  data={performanceData}
                  startAngle={180}
                  endAngle={0}
                >
                  <RadialBar background={{ fill: "#e2e8f0" }} dataKey="value" cornerRadius={6} fill={COLORS.primary} />
                </RadialBarChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center mt-4">
                  <span className="text-3xl font-bold text-foreground">{performanceData[0]?.value.toFixed(1)}%</span>
                  <p className="text-xs text-muted-foreground mt-1">Margen Neto</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
