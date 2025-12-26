"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Package } from "lucide-react"
import { useMemo } from "react"

interface TopProductsProps {
  items: Array<{
    quantity: number
    product_id: string
    products: {
      name: string
      product_code: string
      sale_price: number
      image_url?: string
    } | null
  }>
}

export function TopProducts({ items }: TopProductsProps) {
  const topProducts = useMemo(() => {
    const productMap = new Map<
      string,
      {
        id: string
        name: string
        code: string
        quantity: number
        revenue: number
        price: number
        image?: string
      }
    >()

    items.forEach((item) => {
      if (!item.products) return

      const existing = productMap.get(item.product_id)
      const revenue = item.quantity * item.products.sale_price

      if (existing) {
        existing.quantity += item.quantity
        existing.revenue += revenue
      } else {
        productMap.set(item.product_id, {
          id: item.product_id,
          name: item.products.name,
          code: item.products.product_code,
          quantity: item.quantity,
          revenue: revenue,
          price: item.products.sale_price,
          image: item.products.image_url,
        })
      }
    })

    return Array.from(productMap.values())
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5)
  }, [items])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Productos Más Vendidos</CardTitle>
        <CardDescription>Top 5 productos del último mes</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {topProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center text-muted-foreground">
              <Package className="mb-2 h-12 w-12 opacity-50" />
              <p>No hay ventas registradas</p>
            </div>
          ) : (
            topProducts.map((product, index) => (
              <div key={product.id} className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary font-semibold">
                  {index + 1}
                </div>
                <div className="flex-1 space-y-1">
                  <p className="text-sm font-medium leading-none">{product.name}</p>
                  <p className="text-xs text-muted-foreground">{product.code}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold">{product.quantity} unidades</p>
                  <p className="text-xs text-muted-foreground">${product.revenue.toLocaleString("es-CO")}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}
