"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { ModuleHelpButton } from "@/components/ui/module-help-button"
import { Plus, Tag, Truck } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { createClient } from "@/lib/supabase/client"
import { ProductDialog } from "@/components/products/product-dialog"
import { ProductsTable } from "@/components/products/products-table"
import Link from "next/link"

export default function ProductsPage() {
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<any>(null)
  const supabase = createClient()

  const loadProducts = async () => {
    try {
      const { data, error } = await supabase
        .from("products")
        .select("*, product_categories(name), suppliers(company_name)")
        .order("created_at", { ascending: false })

      if (error) throw error
      setProducts(data || [])
    } catch (error) {
      console.error("Error loading products:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProducts()
  }, [])

  const handleEdit = (product: any) => {
    setSelectedProduct(product)
    setDialogOpen(true)
  }

  const handleCloseDialog = () => {
    setDialogOpen(false)
    setSelectedProduct(null)
    loadProducts()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Productos</h1>
          <p className="text-muted-foreground">Gestiona tu inventario de productos</p>
        </div>
        <div className="flex gap-2">
          <ModuleHelpButton moduleKey="products" />
          <Button variant="outline" asChild>
            <Link href="/dashboard/products/categories">
              <Tag className="mr-2 h-4 w-4" />
              Categorías
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/dashboard/purchases/suppliers">
              <Truck className="mr-2 h-4 w-4" />
              Proveedores
            </Link>
          </Button>
          <Button onClick={() => setDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Nuevo Producto
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lista de Productos</CardTitle>
          <CardDescription>Todos los productos en tu inventario</CardDescription>
        </CardHeader>
        <CardContent>
          <ProductsTable products={products} loading={loading} onEdit={handleEdit} onRefresh={loadProducts} />
        </CardContent>
      </Card>

      <ProductDialog open={dialogOpen} onClose={handleCloseDialog} product={selectedProduct} />
    </div>
  )
}
