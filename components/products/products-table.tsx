"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Edit, Trash2 } from 'lucide-react'
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { useCurrency } from "@/lib/contexts/currency-context"
import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"

interface ProductsTableProps {
  products: any[]
  loading: boolean
  onEdit: (product: any) => void
  onRefresh: () => void
}

export function ProductsTable({ products, loading, onEdit, onRefresh }: ProductsTableProps) {
  const supabase = createClient()
  const { selectedCurrency, convertAmount } = useCurrency()

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase.from("products").delete().eq("id", id)

      if (error) throw error
      toast.success("Producto eliminado")
      onRefresh()
    } catch (error: any) {
      toast.error(error.message)
    }
  }

  const toggleProductStatus = async (productId: string, currentStatus: string) => {
    try {
      const newStatus = currentStatus === 'active' ? 'inactive' : 'active'
      const { error } = await supabase
        .from('products')
        .update({ status: newStatus })
        .eq('id', productId)

      if (error) throw error
      
      toast.success(`Producto ${newStatus === 'active' ? 'activado' : 'desactivado'} correctamente`)
      onRefresh()
    } catch (error) {
      toast.error('Error al cambiar el estado del producto')
    }
  }

  const formatPriceWithEquivalent = (copAmount: number) => {
    const copFormatted = new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    }).format(copAmount)

    if (selectedCurrency === 'COP') {
      return copFormatted
    }

    return (
      <div className="flex flex-col">
        <span className="font-medium">{copFormatted}</span>
        <EquivalentPrice amount={copAmount} currency={selectedCurrency} />
      </div>
    )
  }

  if (loading) {
    return <div className="text-center py-8">Cargando productos...</div>
  }

  if (products.length === 0) {
    return <div className="text-center py-8 text-muted-foreground">No hay productos registrados</div>
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Código</TableHead>
            <TableHead>Nombre</TableHead>
            <TableHead>Categoría</TableHead>
            <TableHead>Proveedor</TableHead>
            <TableHead>Precio Venta</TableHead>
            <TableHead>Stock</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead className="text-right">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {products.map((product) => (
            <TableRow key={product.id}>
              <TableCell className="font-medium">{product.product_code}</TableCell>
              <TableCell>{product.name}</TableCell>
              <TableCell>{product.product_categories?.name || "-"}</TableCell>
              <TableCell>{product.suppliers?.company_name || "Sin asignar"}</TableCell>
              <TableCell>{formatPriceWithEquivalent(product.sale_price)}</TableCell>
              <TableCell>
                <Badge variant={product.stock_quantity <= product.min_stock_level ? "destructive" : "default"}>
                  {product.stock_quantity} {product.unit}
                </Badge>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={product.status === 'active'}
                    onCheckedChange={() => toggleProductStatus(product.id, product.status)}
                  />
                  <span className={cn(
                    "text-sm font-medium",
                    product.status === 'active' ? 'text-green-600' : 'text-gray-400'
                  )}>
                    {product.status === 'active' ? 'Activo' : 'Inactivo'}
                  </span>
                </div>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button variant="ghost" size="icon" onClick={() => onEdit(product)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Esta acción no se puede deshacer. Se eliminará el producto permanentemente.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleDelete(product.id)}>Eliminar</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

function EquivalentPrice({ amount, currency }: { amount: number; currency: string }) {
  const { convertAmount } = useCurrency()
  const [equivalent, setEquivalent] = useState<string>('')

  useEffect(() => {
    convertAmount(amount, 'COP', currency).then((converted) => {
      const localeMap: { [key: string]: string } = {
        USD: 'en-US',
        CNY: 'zh-CN'
      }
      const locale = localeMap[currency] || 'es-CO'
      
      const formatted = new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(converted)
      
      setEquivalent(formatted)
    })
  }, [amount, currency])

  return equivalent ? (
    <span className="text-xs text-muted-foreground">≈ {equivalent}</span>
  ) : null
}
