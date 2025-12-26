"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { createClient } from "@/lib/supabase/client"
import { DollarSign, TrendingDown } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export function ExpensesReport() {
  const [stats, setStats] = useState({
    totalExpenses: 0,
    monthlyExpenses: 0,
  })
  const [topCategories, setTopCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    loadExpensesData()
  }, [])

  const loadExpensesData = async () => {
    try {
      const { data: expenses } = await supabase.from("expenses").select("amount, category, payment_date")

      const totalExpenses = expenses?.reduce((sum, exp) => sum + (exp.amount || 0), 0) || 0

      // Gastos del mes actual
      const now = new Date()
      const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
      const monthlyExpenses =
        expenses
          ?.filter((exp) => new Date(exp.payment_date) >= firstDayOfMonth)
          .reduce((sum, exp) => sum + (exp.amount || 0), 0) || 0

      // Agrupar por categoría
      const categoryExpenses: Record<string, number> = {}
      expenses?.forEach((exp) => {
        if (!categoryExpenses[exp.category]) {
          categoryExpenses[exp.category] = 0
        }
        categoryExpenses[exp.category] += exp.amount
      })

      const topCategoriesArray = Object.entries(categoryExpenses)
        .map(([category, amount]) => ({ category, amount }))
        .sort((a, b) => b.amount - a.amount)
        .slice(0, 5)

      setStats({ totalExpenses, monthlyExpenses })
      setTopCategories(topCategoriesArray)
    } catch (error) {
      console.error("Error loading expenses data:", error)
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

  const categoryLabels: Record<string, string> = {
    office_supplies: "Suministros de oficina",
    utilities: "Servicios públicos",
    rent: "Alquiler",
    salaries: "Salarios",
    marketing: "Marketing",
    travel: "Viajes",
    equipment: "Equipo",
    maintenance: "Mantenimiento",
    insurance: "Seguros",
    taxes: "Impuestos",
    other: "Otros",
  }

  if (loading) {
    return <div className="text-center py-8">Cargando reporte de gastos...</div>
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Gastos Totales</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(stats.totalExpenses)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Gastos del Mes</CardTitle>
            <TrendingDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(stats.monthlyExpenses)}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Gastos por Categoría</CardTitle>
        </CardHeader>
        <CardContent>
          {topCategories.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No hay datos de gastos</div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Categoría</TableHead>
                    <TableHead className="text-right">Total Gastado</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {topCategories.map((cat, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{categoryLabels[cat.category] || cat.category}</TableCell>
                      <TableCell className="text-right">{formatCurrency(cat.amount)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
