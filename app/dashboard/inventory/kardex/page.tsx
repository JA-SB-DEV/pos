"use client"

import { useState, useEffect } from "react"
import { createBrowserClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, TrendingUp, TrendingDown, Filter } from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"

interface InventoryMovement {
  id: string
  product_id: string
  movement_type: string
  quantity: number
  previous_stock: number
  new_stock: number
  unit_cost: number | null
  reference_id: string | null
  reference_type: string | null
  notes: string | null
  created_at: string
  products: {
    name: string
    product_code: string
    unit: string
  }
}

export default function KardexPage() {
  const supabase = createBrowserClient()
  const [movements, setMovements] = useState<InventoryMovement[]>([])
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // Filtros
  const [selectedProduct, setSelectedProduct] = useState<string>("all")
  const [selectedType, setSelectedType] = useState<string>("all")
  const [dateFrom, setDateFrom] = useState<string>("")
  const [dateTo, setDateTo] = useState<string>("")

  useEffect(() => {
    loadData()
  }, [selectedProduct, selectedType, dateFrom, dateTo])

  async function loadData() {
    try {
      setLoading(true)

      // Cargar productos para el filtro
      const { data: productsData } = await supabase
        .from("products")
        .select("id, name, product_code")
        .eq("status", "active")
        .order("name")

      setProducts(productsData || [])

      // Construir query con filtros
      let query = supabase
        .from("inventory_movements")
        .select(`
          *,
          products (
            name,
            product_code,
            unit
          )
        `)
        .order("created_at", { ascending: false })

      if (selectedProduct !== "all") {
        query = query.eq("product_id", selectedProduct)
      }

      if (selectedType !== "all") {
        query = query.eq("movement_type", selectedType)
      }

      if (dateFrom) {
        query = query.gte("created_at", dateFrom)
      }

      if (dateTo) {
        query = query.lte("created_at", dateTo)
      }

      const { data, error } = await query

      if (error) throw error

      setMovements(data || [])
    } catch (error) {
      console.error("Error loading kardex:", error)
      toast.error("Error al cargar el kardex")
    } finally {
      setLoading(false)
    }
  }

  function getMovementBadge(type: string) {
    const badges = {
      purchase: { label: "Compra", color: "default" as const, icon: TrendingUp },
      sale: { label: "Venta", color: "default" as const, icon: TrendingDown },
      adjustment: { label: "Ajuste", color: "secondary" as const, icon: Filter },
      return: { label: "Devolución", color: "secondary" as const, icon: TrendingUp },
    }

    return badges[type as keyof typeof badges] || badges.adjustment
  }

  function clearFilters() {
    setSelectedProduct("all")
    setSelectedType("all")
    setDateFrom("")
    setDateTo("")
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-muted-foreground">Cargando kardex...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" asChild>
          <Link href="/dashboard/inventory">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Kardex de Inventario</h1>
          <p className="text-muted-foreground">Historial completo de movimientos de inventario</p>
        </div>
      </div>

      {/* Filtros */}
      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
          <CardDescription>Filtra los movimientos por producto, tipo y fecha</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label>Producto</Label>
              <Select value={selectedProduct} onValueChange={setSelectedProduct}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los productos</SelectItem>
                  {products.map((product) => (
                    <SelectItem key={product.id} value={product.id}>
                      {product.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Tipo de Movimiento</Label>
              <Select value={selectedType} onValueChange={setSelectedType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="purchase">Compras</SelectItem>
                  <SelectItem value="sale">Ventas</SelectItem>
                  <SelectItem value="adjustment">Ajustes</SelectItem>
                  <SelectItem value="return">Devoluciones</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Desde</Label>
              <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
            </div>

            <div className="space-y-2">
              <Label>Hasta</Label>
              <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
            </div>
          </div>

          <div className="mt-4">
            <Button variant="outline" onClick={clearFilters}>
              Limpiar Filtros
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Movimientos */}
      <Card>
        <CardHeader>
          <CardTitle>Movimientos de Inventario</CardTitle>
          <CardDescription>{movements.length} movimiento(s) encontrado(s)</CardDescription>
        </CardHeader>
        <CardContent>
          {movements.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No se encontraron movimientos con los filtros seleccionados
            </div>
          ) : (
            <div className="space-y-2">
              {movements.map((movement) => {
                const badge = getMovementBadge(movement.movement_type)
                const Icon = badge.icon
                const isIncrease = movement.new_stock > movement.previous_stock

                return (
                  <div key={movement.id} className="flex items-center gap-4 p-4 border rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-medium">{movement.products.name}</p>
                        <Badge variant={badge.color}>{badge.label}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{movement.products.product_code}</p>
                      {movement.notes && <p className="text-sm text-muted-foreground mt-1">{movement.notes}</p>}
                    </div>

                    <div className="text-right">
                      <div className="flex items-center gap-2">
                        <Icon className={`h-4 w-4 ${isIncrease ? "text-green-500" : "text-red-500"}`} />
                        <span className={`font-semibold ${isIncrease ? "text-green-500" : "text-red-500"}`}>
                          {isIncrease ? "+" : ""}
                          {movement.new_stock - movement.previous_stock} {movement.products.unit}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {movement.previous_stock} → {movement.new_stock}
                      </p>
                      {movement.unit_cost && (
                        <p className="text-xs text-muted-foreground">
                          Costo: ${movement.unit_cost.toLocaleString("es-CO")}
                        </p>
                      )}
                    </div>

                    <div className="text-right text-sm text-muted-foreground w-32">
                      {new Date(movement.created_at).toLocaleDateString("es-CO", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                      <br />
                      {new Date(movement.created_at).toLocaleTimeString("es-CO", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
