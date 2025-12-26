"use client"

import { useState, useEffect } from "react"
import { createBrowserClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, Download, TrendingUp, DollarSign, Package } from "lucide-react"
import { formatCurrency } from "@/lib/utils"
import { toast } from "sonner"

interface ValuationItem {
  product_id: string
  product_code: string
  product_name: string
  category_name: string
  supplier_name: string
  stock_quantity: number
  unit: string
  purchase_price: number
  sale_price: number
  total_cost_value: number
  total_sale_value: number
  potential_profit: number
}

export default function InventoryValuationPage() {
  const [items, setItems] = useState<ValuationItem[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    loadValuation()
  }, [])

  async function loadValuation() {
    const supabase = createBrowserClient()
    try {
      const { data, error } = await supabase.from("inventory_valuation").select("*")

      if (error) throw error
      setItems(data || [])
    } catch (error) {
      console.error("Error loading valuation:", error)
      toast.error("Error al cargar la valorización")
    } finally {
      setLoading(false)
    }
  }

  const filteredItems = items.filter(
    (item) =>
      item.product_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.product_code?.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const totalCostValue = filteredItems.reduce((sum, item) => sum + (item.total_cost_value || 0), 0)
  const totalSaleValue = filteredItems.reduce((sum, item) => sum + (item.total_sale_value || 0), 0)
  const totalPotentialProfit = filteredItems.reduce((sum, item) => sum + (item.potential_profit || 0), 0)

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Valorización de Inventario</h1>
          <p className="text-muted-foreground">Análisis financiero de tu stock actual</p>
        </div>
        <Button variant="outline">
          <Download className="mr-2 h-4 w-4" />
          Exportar
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Costo Total del Inventario</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalCostValue)}</div>
            <p className="text-xs text-muted-foreground">Valor basado en precio de compra</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Valor de Venta Potencial</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalSaleValue)}</div>
            <p className="text-xs text-muted-foreground">Valor proyectado a precio de venta</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Utilidad Potencial</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(totalPotentialProfit)}</div>
            <p className="text-xs text-muted-foreground">Margen bruto esperado</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center space-x-2">
        <div className="relative flex-1">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nombre o código..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8"
          />
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Producto</TableHead>
              <TableHead>Categoría</TableHead>
              <TableHead className="text-right">Stock</TableHead>
              <TableHead className="text-right">Costo Unit.</TableHead>
              <TableHead className="text-right">Valor Costo</TableHead>
              <TableHead className="text-right">Precio Venta</TableHead>
              <TableHead className="text-right">Valor Venta</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center h-24">
                  Cargando...
                </TableCell>
              </TableRow>
            ) : filteredItems.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center h-24">
                  No se encontraron productos
                </TableCell>
              </TableRow>
            ) : (
              filteredItems.map((item) => (
                <TableRow key={item.product_id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{item.product_name}</div>
                      <div className="text-sm text-muted-foreground">{item.product_code}</div>
                    </div>
                  </TableCell>
                  <TableCell>{item.category_name || "Sin categoría"}</TableCell>
                  <TableCell className="text-right">
                    {item.stock_quantity} {item.unit}
                  </TableCell>
                  <TableCell className="text-right">{formatCurrency(item.purchase_price)}</TableCell>
                  <TableCell className="text-right font-medium">{formatCurrency(item.total_cost_value)}</TableCell>
                  <TableCell className="text-right">{formatCurrency(item.sale_price)}</TableCell>
                  <TableCell className="text-right">{formatCurrency(item.total_sale_value)}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
