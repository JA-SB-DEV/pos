"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { createClient } from "@/lib/supabase/client"
import { DollarSign, TrendingUp, TrendingDown, Calendar } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

export function IncomeTab() {
  const [payments, setPayments] = useState<any[]>([])
  const [stats, setStats] = useState({
    totalIncome: 0,
    monthlyIncome: 0,
    pendingInvoices: 0,
    paidInvoices: 0,
  })
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    loadIncomeData()
  }, [])

  const loadIncomeData = async () => {
    try {
      // Cargar todos los pagos con información de factura y cliente
      const { data: paymentsData, error: paymentsError } = await supabase
        .from("payments")
        .select(`
          *,
          sales_invoices (
            invoice_number,
            total_amount,
            customers (
              company_name,
              contact_name
            )
          )
        `)
        .order("payment_date", { ascending: false })

      if (paymentsError) throw paymentsError

      // Calcular estadísticas
      const now = new Date()
      const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

      const totalIncome = paymentsData?.reduce((sum, p) => sum + (p.amount || 0), 0) || 0
      const monthlyIncome =
        paymentsData
          ?.filter((p) => new Date(p.payment_date) >= firstDayOfMonth)
          .reduce((sum, p) => sum + (p.amount || 0), 0) || 0

      // Cargar facturas para obtener pendientes y pagadas
      const { data: invoicesData } = await supabase.from("sales_invoices").select("payment_status, total_amount")

      const pendingInvoices = invoicesData?.filter((i) => i.payment_status === "pending").length || 0
      const paidInvoices = invoicesData?.filter((i) => i.payment_status === "paid").length || 0

      setStats({
        totalIncome,
        monthlyIncome,
        pendingInvoices,
        paidInvoices,
      })

      setPayments(paymentsData || [])
    } catch (error: any) {
      console.error("[v0] Error loading income data:", error)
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

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("es-CO")
  }

  if (loading) {
    return <div className="text-center py-8">Cargando análisis de ingresos...</div>
  }

  return (
    <div className="space-y-6">
      {/* Tarjetas de estadísticas */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ingresos Totales</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(stats.totalIncome)}</div>
            <p className="text-xs text-muted-foreground">Todos los tiempos</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ingresos del Mes</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(stats.monthlyIncome)}</div>
            <p className="text-xs text-muted-foreground">Mes actual</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Facturas Pagadas</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.paidInvoices}</div>
            <p className="text-xs text-muted-foreground">Completadas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Facturas Pendientes</CardTitle>
            <TrendingDown className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingInvoices}</div>
            <p className="text-xs text-muted-foreground">Por cobrar</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabla detallada de pagos recibidos */}
      <Card>
        <CardHeader>
          <CardTitle>Detalle de Ingresos</CardTitle>
          <CardDescription>Todos los pagos recibidos</CardDescription>
        </CardHeader>
        <CardContent>
          {payments.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No hay pagos registrados</div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Número de Pago</TableHead>
                    <TableHead>Factura</TableHead>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Fecha</TableHead>
                    <TableHead>Método</TableHead>
                    <TableHead>Monto</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payments.map((payment) => (
                    <TableRow key={payment.id}>
                      <TableCell className="font-medium">{payment.payment_number}</TableCell>
                      <TableCell>{payment.sales_invoices?.invoice_number || "N/A"}</TableCell>
                      <TableCell>
                        {payment.sales_invoices?.customers?.company_name ||
                          payment.sales_invoices?.customers?.contact_name ||
                          "N/A"}
                      </TableCell>
                      <TableCell>{formatDate(payment.payment_date)}</TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {payment.payment_method === "cash"
                            ? "Efectivo"
                            : payment.payment_method === "bank_transfer"
                              ? "Transferencia"
                              : payment.payment_method === "credit_card"
                                ? "Tarjeta de crédito"
                                : payment.payment_method === "debit_card"
                                  ? "Tarjeta de débito"
                                  : payment.payment_method}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-semibold">{formatCurrency(payment.amount)}</TableCell>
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
