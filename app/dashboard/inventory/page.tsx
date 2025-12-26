"use client"

import { useState, useEffect } from "react"
import { createBrowserClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ModuleHelpButton } from "@/components/ui/module-help-button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertTriangle, Package, TrendingDown, TrendingUp, History, ArrowRightLeft, DollarSign } from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"

interface Product {
  id: string
  product_code: string
  name: string
  stock_quantity: number
  min_stock_level: number
  max_stock_level: number
  unit: string
  sale_price: number
  status: string
}

export default function InventoryPage() {
  const supabase = createBrowserClient()
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [lowStockCount, setLowStockCount] = useState(0)
  const [outOfStockCount, setOutOfStockCount] = useState(0)

  useEffect(() => {
    loadProducts()
  }, [])

  async function loadProducts() {
    try {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("status", "active")
        .order("stock_quantity", { ascending: true })

      if (error) throw error

      setProducts(data || [])

      // Calcular productos con stock bajo
      const lowStock = (data || []).filter((p) => p.stock_quantity <= p.min_stock_level && p.stock_quantity > 0)
      const outOfStock = (data || []).filter((p) => p.stock_quantity === 0)

      setLowStockCount(lowStock.length)
      setOutOfStockCount(outOfStock.length)
    } catch (error) {
      console.error("Error loading products:", error)
      toast.error("Error al cargar productos")
    } finally {
      setLoading(false)
    }
  }

  function getStockStatus(product: Product) {
    if (product.stock_quantity === 0) {
      return { label: "Sin Stock", color: "destructive" as const }
    }
    if (product.stock_quantity <= product.min_stock_level) {
      return { label: "Stock Bajo", color: "warning" as const }
    }
    if (product.stock_quantity >= product.max_stock_level) {
      return { label: "Stock Alto", color: "default" as const }
    }
    return { label: "Stock Normal", color: "default" as const }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-muted-foreground">Cargando inventario...</div>
      </div>
    )
  }

  const lowStockProducts = products.filter((p) => p.stock_quantity <= p.min_stock_level && p.stock_quantity > 0)
  const outOfStockProducts = products.filter((p) => p.stock_quantity === 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Gestión de Inventario</h1>
          <p className="text-muted-foreground">Control y seguimiento del inventario en tiempo real</p>
        </div>
        <div className="flex gap-2">
          <ModuleHelpButton moduleKey="inventory" />
          <Button variant="outline" asChild>
            <Link href="/dashboard/inventory/valuation">
              <DollarSign className="h-4 w-4 mr-2" />
              Valorización
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/dashboard/inventory/transfers">
              <ArrowRightLeft className="h-4 w-4 mr-2" />
              Transferencias
            </Link>
          </Button>
          <Button asChild>
            <Link href="/dashboard/inventory/kardex">
              <History className="h-4 w-4 mr-2" />
              Ver Kardex
            </Link>
          </Button>
        </div>
      </div>

      {/* Alertas de stock */}
      {(outOfStockCount > 0 || lowStockCount > 0) && (
        <div className="space-y-4">
          {outOfStockCount > 0 && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <strong>{outOfStockCount}</strong> producto{outOfStockCount > 1 ? "s" : ""} sin stock
              </AlertDescription>
            </Alert>
          )}

          {lowStockCount > 0 && (
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <strong>{lowStockCount}</strong> producto{lowStockCount > 1 ? "s" : ""} con stock bajo
              </AlertDescription>
            </Alert>
          )}
        </div>
      )}

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Productos</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{products.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sin Stock</CardTitle>
            <TrendingDown className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{outOfStockCount}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Stock Bajo</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-500">{lowStockCount}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Stock Saludable</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-500">{products.length - outOfStockCount - lowStockCount}</div>
          </CardContent>
        </Card>
      </div>

      {/* Productos sin stock */}
      {outOfStockProducts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-destructive">Productos Sin Stock</CardTitle>
            <CardDescription>Productos que requieren reabastecimiento urgente</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {outOfStockProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between p-4 border rounded-lg bg-destructive/5"
                >
                  <div className="flex-1">
                    <p className="font-medium">{product.name}</p>
                    <p className="text-sm text-muted-foreground">{product.product_code}</p>
                  </div>
                  <div className="text-right">
                    <Badge variant="destructive">Sin Stock</Badge>
                    <p className="text-sm text-muted-foreground mt-1">Mín: {product.min_stock_level}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Productos con stock bajo */}
      {lowStockProducts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-yellow-600">Productos con Stock Bajo</CardTitle>
            <CardDescription>Productos que necesitan reabastecimiento pronto</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {lowStockProducts.map((product) => (
                <div key={product.id} className="flex items-center justify-between p-4 border rounded-lg bg-yellow-50">
                  <div className="flex-1">
                    <p className="font-medium">{product.name}</p>
                    <p className="text-sm text-muted-foreground">{product.product_code}</p>
                  </div>
                  <div className="text-right">
                    <Badge variant="outline" className="border-yellow-500 text-yellow-700">
                      Stock Bajo
                    </Badge>
                    <p className="text-sm text-muted-foreground mt-1">
                      Actual: {product.stock_quantity} | Mín: {product.min_stock_level}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Todos los productos */}
      <Card>
        <CardHeader>
          <CardTitle>Inventario Completo</CardTitle>
          <CardDescription>Estado de todos los productos</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {products.map((product) => {
              const status = getStockStatus(product)
              return (
                <div
                  key={product.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                >
                  <div className="flex-1">
                    <p className="font-medium">{product.name}</p>
                    <p className="text-sm text-muted-foreground">{product.product_code}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="font-semibold">
                        {product.stock_quantity} {product.unit}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Mín: {product.min_stock_level} | Máx: {product.max_stock_level}
                      </p>
                    </div>
                    <Badge variant={status.color}>{status.label}</Badge>
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
