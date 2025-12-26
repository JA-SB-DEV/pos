"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Area, AreaChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer, Legend } from "recharts"
import { useMemo } from "react"

interface CashFlowProjectionProps {
  upcomingPayments: Array<{
    due_date: string
    total_amount: number
    paid_amount: number
  }>
  expenses: Array<{
    amount: number
    payment_date: string
  }>
}

export function CashFlowProjection({ upcomingPayments, expenses }: CashFlowProjectionProps) {
  const projectionData = useMemo(() => {
    const today = new Date()
    const monthlyData = new Map<string, { month: string; ingresos: number; gastos: number; flujo: number }>()

    // Initialize next 3 months
    for (let i = 0; i < 3; i++) {
      const date = new Date(today.getFullYear(), today.getMonth() + i, 1)
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`
      const monthName = date.toLocaleDateString("es-CO", { month: "short", year: "numeric" })
      monthlyData.set(monthKey, { month: monthName, ingresos: 0, gastos: 0, flujo: 0 })
    }

    // Add upcoming payments (ingresos proyectados)
    upcomingPayments.forEach((payment) => {
      const date = new Date(payment.due_date)
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`

      if (monthlyData.has(monthKey)) {
        const current = monthlyData.get(monthKey)!
        const pending = payment.total_amount - (payment.paid_amount || 0)
        current.ingresos += pending
      }
    })

    // Average monthly expenses for projection
    const avgMonthlyExpense = expenses.length > 0 ? expenses.reduce((sum, exp) => sum + exp.amount, 0) / 6 : 0

    // Apply average expense to each month
    monthlyData.forEach((data) => {
      data.gastos = avgMonthlyExpense
      data.flujo = data.ingresos - data.gastos
    })

    return Array.from(monthlyData.values())
  }, [upcomingPayments, expenses])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Proyección de Flujo de Caja</CardTitle>
        <CardDescription>Estimación para los próximos 3 meses</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer
          config={{
            ingresos: {
              label: "Ingresos Proyectados",
              color: "#10b981",
            },
            gastos: {
              label: "Gastos Proyectados",
              color: "#ef4444",
            },
            flujo: {
              label: "Flujo Neto",
              color: "#3b82f6",
            },
          }}
          className="h-[300px]"
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={projectionData}>
              <defs>
                <linearGradient id="colorIngresos" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-ingresos)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="var(--color-ingresos)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorGastos" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-gastos)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="var(--color-gastos)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="month" className="text-xs" />
              <YAxis className="text-xs" />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Legend />
              <Area
                type="monotone"
                dataKey="ingresos"
                stroke="var(--color-ingresos)"
                fillOpacity={1}
                fill="url(#colorIngresos)"
                name="Ingresos"
              />
              <Area
                type="monotone"
                dataKey="gastos"
                stroke="var(--color-gastos)"
                fillOpacity={1}
                fill="url(#colorGastos)"
                name="Gastos"
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
