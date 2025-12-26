"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Download, Truck, Clock, DollarSign } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useCurrencyFormat } from "@/hooks/use-currency-format"

export function SuppliersReport() {
  const [stats, setStats] = useState({
    totalSuppliers: 0,
    totalPurchases: 0,
    pendingPayments: 0,
    averagePurchaseValue: 0,
  })
  const [topSuppliers, setTopSuppliers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()
  const { formatCOP } = useCurrencyFormat()

  useEffect(() => {
    loadSuppliersData()
  }, [])

  const loadSuppliersData = async () => {
    try {
      const { data: suppliers } = await supabase
        .from("suppliers")
        .select("id, company_name, contact_name, email, phone")

      const totalSuppliers = suppliers?.length || 0

      const { data: purchaseOrders } = await supabase
        .from("purchase_orders")
        .select("supplier_id, total_amount, status, payment_status, paid_amount")

      const totalPurchases = purchaseOrders?.reduce((sum, po) => sum + (po.total_amount || 0), 0) || 0

      const pendingPayments =
        purchaseOrders
          ?.filter((po) => po.payment_status === "pending" || po.payment_status === "partial")
          .reduce((sum, po) => sum + ((po.total_amount || 0) - (po.paid_amount || 0)), 0) || 0

      // Agrupar por proveedor
      const supplierPurchases: Record<string, { total: number; count: number }> = {}
      purchaseOrders?.forEach((po) => {
        if (!supplierPurchases[po.supplier_id]) {
          supplierPurchases[po.supplier_id] = { total: 0, count: 0 }
        }
        supplierPurchases[po.supplier_id].total += po.total_amount || 0
        supplierPurchases[po.supplier_id].count += 1
      })

      const topSuppliersArray = suppliers
        ?.map((supplier) => ({
          ...supplier,
          displayName: supplier.company_name || supplier.contact_name || "Sin nombre",
          totalPurchased: supplierPurchases[supplier.id]?.total || 0,
          orderCount: supplierPurchases[supplier.id]?.count || 0,
        }))
        .sort((a, b) => b.totalPurchased - a.totalPurchased)
        .slice(0, 10)

      setStats({
        totalSuppliers,
        totalPurchases,
        pendingPayments,
        averagePurchaseValue: purchaseOrders && purchaseOrders.length > 0 ? totalPurchases / purchaseOrders.length : 0,
      })
      setTopSuppliers(topSuppliersArray || [])
    } catch (error) {
      console.error("Error loading suppliers data:", error)
    } finally {
      setLoading(false)
    }
  }

  const exportToExcel = () => {
    if (topSuppliers.length === 0) return

    const data = topSuppliers.map((supplier) => ({
      Proveedor: supplier.displayName,
      Email: supplier.email || "",
      Teléfono: supplier.phone || "",
      "Total Comprado": supplier.totalPurchased,
      "Número de Órdenes": supplier.orderCount,
    }))

    const csv = [Object.keys(data[0]).join(","), ...data.map((row) => Object.values(row).join(","))].join("\n")

    const blob = new Blob([csv], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "reporte_proveedores.csv"
    a.click()
  }

  if (loading) {
    return <div className="text-center py-8">Cargando reporte de proveedores...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button onClick={exportToExcel} variant="outline" disabled={topSuppliers.length === 0}>
          <Download className="mr-2 h-4 w-4" />
          Exportar
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Proveedores</CardTitle>
            <Truck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalSuppliers}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Compras</CardTitle>
            <DollarSign className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCOP(stats.totalPurchases)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pagos Pendientes</CardTitle>
            <Clock className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCOP(stats.pendingPayments)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Compra Promedio</CardTitle>
            <DollarSign className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCOP(stats.averagePurchaseValue)}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Top 10 Proveedores</CardTitle>
        </CardHeader>
        <CardContent>
          {topSuppliers.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No hay datos de proveedores</div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Proveedor</TableHead>
                    <TableHead>Contacto</TableHead>
                    <TableHead className="text-right">Total Comprado</TableHead>
                    <TableHead className="text-right">Órdenes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {topSuppliers.map((supplier) => (
                    <TableRow key={supplier.id}>
                      <TableCell className="font-medium">{supplier.displayName}</TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div>{supplier.email || "-"}</div>
                          <div className="text-muted-foreground">{supplier.phone || "-"}</div>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-semibold">{formatCOP(supplier.totalPurchased)}</TableCell>
                      <TableCell className="text-right">{supplier.orderCount}</TableCell>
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
