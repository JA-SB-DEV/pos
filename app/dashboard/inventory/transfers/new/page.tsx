"use client"

import { useState, useEffect } from "react"
import { createBrowserClient } from "@supabase/ssr"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ArrowLeft, Trash2, Plus, Save } from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"

interface Location {
  id: string
  name: string
}

interface Product {
  id: string
  name: string
  product_code: string
  stock_quantity: number
}

interface TransferItem {
  product_id: string
  product_name: string
  quantity: number
  current_stock: number
}

export default function NewTransferPage() {
  const router = useRouter()
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  const [locations, setLocations] = useState<Location[]>([])
  const [products, setProducts] = useState<Product[]>([])

  const [sourceLocation, setSourceLocation] = useState("")
  const [destinationLocation, setDestinationLocation] = useState("")
  const [notes, setNotes] = useState("")

  const [selectedProduct, setSelectedProduct] = useState("")
  const [quantity, setQuantity] = useState(1)
  const [items, setItems] = useState<TransferItem[]>([])

  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    const [locationsRes, productsRes] = await Promise.all([
      supabase.from("locations").select("id, name").eq("is_active", true),
      supabase.from("products").select("id, name, product_code, stock_quantity").eq("status", "active"),
    ])

    if (locationsRes.data) setLocations(locationsRes.data)
    if (productsRes.data) setProducts(productsRes.data)
  }

  function addItem() {
    if (!selectedProduct || quantity <= 0) return

    const product = products.find((p) => p.id === selectedProduct)
    if (!product) return

    if (items.some((i) => i.product_id === product.id)) {
      toast.error("El producto ya está en la lista")
      return
    }

    setItems([
      ...items,
      {
        product_id: product.id,
        product_name: product.name,
        quantity: quantity,
        current_stock: product.stock_quantity,
      },
    ])

    setSelectedProduct("")
    setQuantity(1)
  }

  function removeItem(index: number) {
    setItems(items.filter((_, i) => i !== index))
  }

  async function handleSubmit() {
    if (!sourceLocation || !destinationLocation || items.length === 0) {
      toast.error("Complete todos los campos requeridos")
      return
    }

    if (sourceLocation === destinationLocation) {
      toast.error("El origen y destino no pueden ser iguales")
      return
    }

    setLoading(true)
    try {
      // 1. Create Transfer Header
      const { data: transfer, error: transferError } = await supabase
        .from("warehouse_transfers")
        .insert({
          transfer_number: `TRF-${Date.now().toString().slice(-6)}`,
          source_location_id: sourceLocation,
          destination_location_id: destinationLocation,
          status: "pending",
          notes: notes,
        })
        .select()
        .single()

      if (transferError) throw transferError

      // 2. Create Transfer Items
      const transferItems = items.map((item) => ({
        transfer_id: transfer.id,
        product_id: item.product_id,
        quantity: item.quantity,
      }))

      const { error: itemsError } = await supabase.from("warehouse_transfer_items").insert(transferItems)

      if (itemsError) throw itemsError

      toast.success("Transferencia creada exitosamente")
      router.push("/dashboard/inventory/transfers")
    } catch (error: any) {
      console.error("Error creating transfer:", error)
      toast.error(error.message || "Error al procesar la transferencia")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/dashboard/inventory/transfers">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Nueva Transferencia</h1>
          <p className="text-muted-foreground">Mover inventario entre bodegas</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Detalles del Movimiento</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Bodega Origen</Label>
              <Select value={sourceLocation} onValueChange={setSourceLocation}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar origen" />
                </SelectTrigger>
                <SelectContent>
                  {locations.map((loc) => (
                    <SelectItem key={loc.id} value={loc.id}>
                      {loc.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Bodega Destino</Label>
              <Select value={destinationLocation} onValueChange={setDestinationLocation}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar destino" />
                </SelectTrigger>
                <SelectContent>
                  {locations.map((loc) => (
                    <SelectItem key={loc.id} value={loc.id}>
                      {loc.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Notas</Label>
              <Textarea
                placeholder="Observaciones adicionales..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Agregar Productos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Producto</Label>
              <Select value={selectedProduct} onValueChange={setSelectedProduct}>
                <SelectTrigger>
                  <SelectValue placeholder="Buscar producto..." />
                </SelectTrigger>
                <SelectContent>
                  {products.map((prod) => (
                    <SelectItem key={prod.id} value={prod.id}>
                      {prod.product_code} - {prod.name} (Stock: {prod.stock_quantity})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-4 items-end">
              <div className="space-y-2 flex-1">
                <Label>Cantidad</Label>
                <Input
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(Number.parseInt(e.target.value))}
                />
              </div>
              <Button onClick={addItem} type="button">
                <Plus className="h-4 w-4 mr-2" />
                Agregar
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Items a Transferir</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableHead>Producto</TableHead>
              <TableHead className="text-right">Stock Actual</TableHead>
              <TableHead className="text-right">Cantidad</TableHead>
              <TableHead></TableHead>
            </TableHeader>
            <TableBody>
              {items.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground">
                    No hay items agregados
                  </TableCell>
                </TableRow>
              ) : (
                items.map((item, index) => (
                  <TableRow key={index}>
                    <TableCell>{item.product_name}</TableCell>
                    <TableCell className="text-right">{item.current_stock}</TableCell>
                    <TableCell className="text-right">{item.quantity}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" onClick={() => removeItem(index)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-4">
        <Button variant="outline" asChild>
          <Link href="/dashboard/inventory/transfers">Cancelar</Link>
        </Button>
        <Button onClick={handleSubmit} disabled={loading || items.length === 0}>
          <Save className="h-4 w-4 mr-2" />
          {loading ? "Procesando..." : "Crear Transferencia"}
        </Button>
      </div>
    </div>
  )
}
