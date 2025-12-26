"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Download, Users, Star, TrendingUp } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useCurrencyFormat } from "@/hooks/use-currency-format"
import { Badge } from "@/components/ui/badge"

export function CustomersReport() {
  const [stats, setStats] = useState({
    totalCustomers: 0,
    activeCustomers: 0,
    newCustomersThisMonth: 0,
    averageOrderValue: 0,
  })
  const [topCustomers, setTopCustomers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()
  const { formatCOP } = useCurrencyFormat()

  useEffect(() => {
    loadCustomersData()
  }, [])

  const loadCustomersData = async () => {
    try {
      const { data: customers } = await supabase
        .from("customers")
        .select("id, contact_name, company_name, email, created_at, customer_type")

      const totalCustomers = customers?.length || 0

      // Clientes nuevos este mes
      const now = new Date()
      const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
      const newCustomersThisMonth = customers?.filter((c) => new Date(c.created_at) >= firstDayOfMonth).length || 0

      // Cargar facturas por cliente
      const { data: invoices } = await supabase
        .from("sales_invoices")
        .select("customer_id, total_amount")
        .eq("payment_status", "paid")

      // Agrupar por cliente
      const customerSales: Record<string, { total: number; count: number }> = {}
      invoices?.forEach((inv) => {
        if (!customerSales[inv.customer_id]) {
          customerSales[inv.customer_id] = { total: 0, count: 0 }
        }
        customerSales[inv.customer_id].total += inv.total_amount
        customerSales[inv.customer_id].count += 1
      })

      const activeCustomers = Object.keys(customerSales).length

      const topCustomersArray = customers
        ?.map((customer) => ({
          ...customer,
          displayName: customer.company_name || customer.contact_name || "Sin nombre",
          totalSpent: customerSales[customer.id]?.total || 0,
          orderCount: customerSales[customer.id]?.count || 0,
        }))
        .sort((a, b) => b.totalSpent - a.totalSpent)
        .slice(0, 10)

      const totalRevenue = invoices?.reduce((sum, inv) => sum + inv.total_amount, 0) || 0
      const totalInvoices = invoices?.length || 0

      setStats({
        totalCustomers,
        activeCustomers,
        newCustomersThisMonth,
        averageOrderValue: totalInvoices > 0 ? totalRevenue / totalInvoices : 0,
      })
      setTopCustomers(topCustomersArray || [])
    } catch (error) {
      console.error("Error loading customers data:", error)
    } finally {
      setLoading(false)
    }
  }

  const exportToExcel = () => {
    if (topCustomers.length === 0) return

    const data = topCustomers.map((customer) => ({
      Cliente: customer.displayName,
      Email: customer.email || "",
      Tipo: customer.customer_type,
      "Total Gastado": customer.totalSpent,
      "Número de Pedidos": customer.orderCount,
    }))

    const csv = [Object.keys(data[0]).join(","), ...data.map((row) => Object.values(row).join(","))].join("\n")

    const blob = new Blob([csv], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "reporte_clientes.csv"
    a.click()
  }

  if (loading) {
    return <div className="text-center py-8">Cargando reporte de clientes...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button onClick={exportToExcel} variant="outline" disabled={topCustomers.length === 0}>
          <Download className="mr-2 h-4 w-4" />
          Exportar
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Clientes</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalCustomers}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Clientes Activos</CardTitle>
            <Star className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeCustomers}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Nuevos Este Mes</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.newCustomersThisMonth}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pedido Promedio</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCOP(stats.averageOrderValue)}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Top 10 Clientes</CardTitle>
        </CardHeader>
        <CardContent>
          {topCustomers.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No hay datos de clientes</div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead className="text-right">Total Gastado</TableHead>
                    <TableHead className="text-right">Pedidos</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {topCustomers.map((customer, index) => (
                    <TableRow key={customer.id}>
                      <TableCell className="font-medium">
                        {index === 0 && <Star className="inline mr-2 h-4 w-4 text-yellow-500" />}
                        {customer.displayName}
                      </TableCell>
                      <TableCell>
                        <Badge variant={customer.customer_type === "company" ? "default" : "secondary"}>
                          {customer.customer_type === "company" ? "Empresa" : "Individual"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-semibold">{formatCOP(customer.totalSpent)}</TableCell>
                      <TableCell className="text-right">{customer.orderCount}</TableCell>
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
