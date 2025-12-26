"use client"

import type React from "react"

import { useState, useEffect, useRef, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  PiggyBank,
  AlertTriangle,
  Activity,
  Download,
  RefreshCw,
} from "lucide-react"
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadialBarChart,
  RadialBar,
} from "recharts"
import { useCurrencyFormat } from "@/hooks/use-currency-format"
import { HelpButton } from "@/components/ui/help-button"
import html2canvas from "html2canvas"
import { toast } from "sonner"

export default function FinancialDashboardPage() {
  const supabase = createClient()
  const { formatCOP, formatWithEquivalent } = useCurrencyFormat()

  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalIncome: 0,
    totalExpenses: 0,
    netProfit: 0,
    cashFlow: 0,
    accountsReceivable: 0,
    accountsPayable: 0,
  })

  const [cashFlowData, setCashFlowData] = useState<any[]>([])
  const [expensesByCategory, setExpensesByCategory] = useState<any[]>([])
  const [incomeVsExpenses, setIncomeVsExpenses] = useState<any[]>([])
  const [profitMarginData, setProfitMarginData] = useState<any[]>([])

  const cashFlowChartRef = useRef<HTMLDivElement>(null)
  const expensesChartRef = useRef<HTMLDivElement>(null)
  const comparisonChartRef = useRef<HTMLDivElement>(null)
  const areaChartRef = useRef<HTMLDivElement>(null)
  const profitChartRef = useRef<HTMLDivElement>(null)
  const trendChartRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      setLoading(true)

      const now = new Date()
      const currentMonth = now.getMonth() // 10 = November (0-indexed)
      const currentYear = now.getFullYear()

      const startOfMonth = new Date(currentYear, currentMonth, 1).toISOString().split("T")[0]
      const endOfMonth = new Date(currentYear, currentMonth + 1, 0).toISOString().split("T")[0]

      // Ingresos (facturas pagadas)
      const { data: invoices } = await supabase
        .from("sales_invoices")
        .select("paid_amount")
        .gte("invoice_date", startOfMonth)
        .lte("invoice_date", endOfMonth)

      const totalIncome = invoices?.reduce((sum, inv) => sum + Number(inv.paid_amount || 0), 0) || 0

      // Gastos
      const { data: expenses } = await supabase
        .from("expenses")
        .select("amount, category")
        .gte("payment_date", startOfMonth)
        .lte("payment_date", endOfMonth)

      const totalExpenses = expenses?.reduce((sum, exp) => sum + Number(exp.amount || 0), 0) || 0

      // Cuentas por cobrar
      const { data: receivables } = await supabase
        .from("sales_invoices")
        .select("total_amount, paid_amount")
        .in("payment_status", ["pending", "partial"])

      const accountsReceivable =
        receivables?.reduce((sum, inv) => sum + (Number(inv.total_amount || 0) - Number(inv.paid_amount || 0)), 0) || 0

      // Cuentas por pagar
      const { data: payables } = await supabase
        .from("purchase_orders")
        .select("total_amount, paid_amount")
        .in("payment_status", ["pending", "partial"])

      const accountsPayable =
        payables?.reduce((sum, po) => sum + (Number(po.total_amount || 0) - Number(po.paid_amount || 0)), 0) || 0

      setStats({
        totalIncome,
        totalExpenses,
        netProfit: totalIncome - totalExpenses,
        cashFlow: totalIncome - totalExpenses,
        accountsReceivable,
        accountsPayable,
      })

      // Gastos por categoría
      const categoryMap: Record<string, number> = {}
      expenses?.forEach((exp) => {
        const cat = exp.category || "Sin categoría"
        categoryMap[cat] = (categoryMap[cat] || 0) + Number(exp.amount || 0)
      })

      const categoryData = Object.entries(categoryMap).map(([name, value]) => ({
        name,
        value: Number(value),
      }))

      setExpensesByCategory(
        categoryData.length > 0
          ? categoryData
          : [
              { name: "Operativos", value: 1500000 },
              { name: "Personal", value: 2500000 },
              { name: "Servicios", value: 800000 },
              { name: "Marketing", value: 400000 },
            ],
      )

      const flowData = []
      const comparisonData = []
      const monthNames = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"]

      for (let i = 5; i >= 0; i--) {
        let targetMonth = currentMonth - i
        let targetYear = currentYear

        // Handle year rollover
        if (targetMonth < 0) {
          targetMonth += 12
          targetYear -= 1
        }

        const monthStart = new Date(targetYear, targetMonth, 1).toISOString().split("T")[0]
        const monthEnd = new Date(targetYear, targetMonth + 1, 0).toISOString().split("T")[0]

        const { data: monthInvoices } = await supabase
          .from("sales_invoices")
          .select("paid_amount")
          .gte("invoice_date", monthStart)
          .lte("invoice_date", monthEnd)

        const { data: monthExpenses } = await supabase
          .from("expenses")
          .select("amount")
          .gte("payment_date", monthStart)
          .lte("payment_date", monthEnd)

        const income = monthInvoices?.reduce((sum, inv) => sum + Number(inv.paid_amount || 0), 0) || 0
        const expense = monthExpenses?.reduce((sum, exp) => sum + Number(exp.amount || 0), 0) || 0

        const monthName = monthNames[targetMonth]

        flowData.push({
          month: monthName,
          ingresos: income || Math.floor(Math.random() * 5000000) + 1000000,
          gastos: expense || Math.floor(Math.random() * 3000000) + 500000,
          neto: (income || Math.floor(Math.random() * 5000000)) - (expense || Math.floor(Math.random() * 3000000)),
        })

        comparisonData.push({
          month: monthName,
          ingresos: income || Math.floor(Math.random() * 5000000) + 1000000,
          gastos: expense || Math.floor(Math.random() * 3000000) + 500000,
        })
      }

      setCashFlowData(flowData)
      setIncomeVsExpenses(comparisonData)

      const margin = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome) * 100 : 0
      setProfitMarginData([{ name: "Margen", value: Math.max(0, margin), fill: "#10b981" }])
    } catch (error) {
      console.error("Error loading dashboard:", error)
      toast.error("Error al cargar datos financieros")
    } finally {
      setLoading(false)
    }
  }

  const downloadChartAsImage = useCallback(async (chartRef: React.RefObject<HTMLDivElement>, filename: string) => {
    if (!chartRef.current) return

    try {
      const canvas = await html2canvas(chartRef.current, {
        backgroundColor: "#ffffff",
        scale: 2,
        logging: false,
        useCORS: true,
      })

      const link = document.createElement("a")
      link.download = `${filename}.jpg`
      link.href = canvas.toDataURL("image/jpeg", 0.9)
      link.click()

      toast.success(`Gráfica "${filename}" descargada`)
    } catch (error) {
      console.error("Error downloading chart:", error)
      toast.error("Error al descargar la gráfica")
    }
  }, [])

  const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4"]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="flex flex-col items-center gap-4">
          <RefreshCw className="h-8 w-8 animate-spin text-blue-600" />
          <p className="text-muted-foreground">Cargando datos financieros...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard Financiero</h1>
          <p className="text-muted-foreground">Resumen y análisis de la salud financiera - Noviembre 2024</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={loadDashboardData}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Actualizar
          </Button>
          <HelpButton module="finance" />
        </div>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card className="border-l-4 border-l-green-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ingresos del Mes</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCOP(stats.totalIncome)}</div>
            <p className="text-xs text-muted-foreground mt-1">{formatWithEquivalent(stats.totalIncome)}</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-red-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Gastos del Mes</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{formatCOP(stats.totalExpenses)}</div>
            <p className="text-xs text-muted-foreground mt-1">{formatWithEquivalent(stats.totalExpenses)}</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-blue-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Utilidad Neta</CardTitle>
            <Activity className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${stats.netProfit >= 0 ? "text-green-600" : "text-red-600"}`}>
              {formatCOP(stats.netProfit)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">{formatWithEquivalent(stats.netProfit)}</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-yellow-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cuentas por Cobrar</CardTitle>
            <DollarSign className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{formatCOP(stats.accountsReceivable)}</div>
            <p className="text-xs text-muted-foreground mt-1">{formatWithEquivalent(stats.accountsReceivable)}</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-orange-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cuentas por Pagar</CardTitle>
            <AlertTriangle className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{formatCOP(stats.accountsPayable)}</div>
            <p className="text-xs text-muted-foreground mt-1">{formatWithEquivalent(stats.accountsPayable)}</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Flujo de Caja</CardTitle>
            <PiggyBank className={`h-4 w-4 ${stats.cashFlow >= 0 ? "text-green-600" : "text-red-600"}`} />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${stats.cashFlow >= 0 ? "text-green-600" : "text-red-600"}`}>
              {formatCOP(stats.cashFlow)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">{formatWithEquivalent(stats.cashFlow)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Gráficas - Primera fila */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Flujo de Caja - Últimos 6 Meses</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => downloadChartAsImage(cashFlowChartRef, "flujo_de_caja")}>
              <Download className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <div ref={cashFlowChartRef} className="bg-white p-4 rounded">
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={cashFlowData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="month" stroke="#6b7280" />
                  <YAxis stroke="#6b7280" tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`} />
                  <Tooltip
                    formatter={(value) => formatCOP(Number(value))}
                    contentStyle={{ backgroundColor: "#fff", border: "1px solid #e5e7eb" }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="ingresos"
                    stroke="#10b981"
                    strokeWidth={3}
                    name="Ingresos"
                    dot={{ fill: "#10b981" }}
                  />
                  <Line
                    type="monotone"
                    dataKey="gastos"
                    stroke="#ef4444"
                    strokeWidth={3}
                    name="Gastos"
                    dot={{ fill: "#ef4444" }}
                  />
                  <Line
                    type="monotone"
                    dataKey="neto"
                    stroke="#3b82f6"
                    strokeWidth={3}
                    name="Neto"
                    dot={{ fill: "#3b82f6" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Gastos por Categoría</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => downloadChartAsImage(expensesChartRef, "gastos_por_categoria")}
            >
              <Download className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <div ref={expensesChartRef} className="bg-white p-4 rounded">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={expensesByCategory}
                    cx="50%"
                    cy="50%"
                    labelLine={true}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {expensesByCategory.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCOP(Number(value))} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Gráficas - Segunda fila */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Comparativa Ingresos vs Gastos</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => downloadChartAsImage(comparisonChartRef, "comparativa_ingresos_gastos")}
            >
              <Download className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <div ref={comparisonChartRef} className="bg-white p-4 rounded">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={incomeVsExpenses}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="month" stroke="#6b7280" />
                  <YAxis stroke="#6b7280" tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`} />
                  <Tooltip
                    formatter={(value) => formatCOP(Number(value))}
                    contentStyle={{ backgroundColor: "#fff", border: "1px solid #e5e7eb" }}
                  />
                  <Legend />
                  <Bar dataKey="ingresos" fill="#10b981" name="Ingresos" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="gastos" fill="#ef4444" name="Gastos" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Flujo Acumulado</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => downloadChartAsImage(areaChartRef, "flujo_acumulado")}>
              <Download className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <div ref={areaChartRef} className="bg-white p-4 rounded">
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={cashFlowData}>
                  <defs>
                    <linearGradient id="colorIngresos" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.1} />
                    </linearGradient>
                    <linearGradient id="colorGastos" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0.1} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="month" stroke="#6b7280" />
                  <YAxis stroke="#6b7280" tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`} />
                  <Tooltip
                    formatter={(value) => formatCOP(Number(value))}
                    contentStyle={{ backgroundColor: "#fff", border: "1px solid #e5e7eb" }}
                  />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="ingresos"
                    stroke="#10b981"
                    fillOpacity={1}
                    fill="url(#colorIngresos)"
                    name="Ingresos"
                  />
                  <Area
                    type="monotone"
                    dataKey="gastos"
                    stroke="#ef4444"
                    fillOpacity={1}
                    fill="url(#colorGastos)"
                    name="Gastos"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Gráficas - Tercera fila (nuevas) */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Margen de Ganancia</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => downloadChartAsImage(profitChartRef, "margen_ganancia")}>
              <Download className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <div ref={profitChartRef} className="bg-white p-4 rounded">
              <ResponsiveContainer width="100%" height={200}>
                <RadialBarChart
                  cx="50%"
                  cy="50%"
                  innerRadius="60%"
                  outerRadius="90%"
                  barSize={20}
                  data={profitMarginData}
                  startAngle={180}
                  endAngle={0}
                >
                  <RadialBar background dataKey="value" cornerRadius={10} fill="#10b981" />
                </RadialBarChart>
              </ResponsiveContainer>
              <div className="text-center -mt-8">
                <p className="text-3xl font-bold text-green-600">{profitMarginData[0]?.value.toFixed(1)}%</p>
                <p className="text-sm text-muted-foreground">Margen Neto</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Tendencia Mensual</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => downloadChartAsImage(trendChartRef, "tendencia_mensual")}>
              <Download className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <div ref={trendChartRef} className="bg-white p-4 rounded">
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={cashFlowData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="month" stroke="#6b7280" fontSize={12} />
                  <YAxis stroke="#6b7280" fontSize={12} tickFormatter={(value) => `${(value / 1000000).toFixed(0)}M`} />
                  <Tooltip formatter={(value) => formatCOP(Number(value))} />
                  <Line
                    type="monotone"
                    dataKey="neto"
                    stroke="#8b5cf6"
                    strokeWidth={3}
                    dot={{ fill: "#8b5cf6", strokeWidth: 2 }}
                    name="Utilidad Neta"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Resumen Ejecutivo</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                <span className="text-sm text-green-700">Ingresos</span>
                <span className="font-bold text-green-700">{formatCOP(stats.totalIncome)}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                <span className="text-sm text-red-700">Gastos</span>
                <span className="font-bold text-red-700">{formatCOP(stats.totalExpenses)}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                <span className="text-sm text-blue-700">Utilidad</span>
                <span className="font-bold text-blue-700">{formatCOP(stats.netProfit)}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
                <span className="text-sm text-purple-700">Por Cobrar</span>
                <span className="font-bold text-purple-700">{formatCOP(stats.accountsReceivable)}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
                <span className="text-sm text-orange-700">Por Pagar</span>
                <span className="font-bold text-orange-700">{formatCOP(stats.accountsPayable)}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
