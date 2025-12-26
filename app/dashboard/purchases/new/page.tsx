"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createBrowserClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { ArrowLeft, Plus, Trash2 } from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"

interface Supplier {
  id: string
  supplier_code: string
  contact_name: string
  company_name: string
  email: string
  phone: string
}

interface Product {
  id: string
  product_code: string
  name: string
  purchase_price: number
  stock_quantity: number
  supplier_id: string
}

interface OrderItem {
  product_id: string
  product_name: string
  quantity: number
  unit_price: number
  subtotal: number
  description: string
  tax_rate: number
  tax_amount: number
  total: number
}

export default function NewPurchasePage() {
  const router = useRouter()
  const supabase = createBrowserClient()

  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [supplierId, setSupplierId] = useState("")
  const [orderDate, setOrderDate] = useState(new Date().toISOString().split("T")[0])
  const [expectedDate, setExpectedDate] = useState(() => {
    const date = new Date()
    date.setDate(date.getDate() + 15) // 15 días por defecto
    return date.toISOString().split("T")[0]
  })
  const [notes, setNotes] = useState("")
  const [items, setItems] = useState<OrderItem[]>([])

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    if (supplierId) {
      const filtered = products.filter((p) => p.supplier_id === supplierId)
      setFilteredProducts(filtered)

      setItems(
        items.filter((item) => {
          const product = products.find((p) => p.id === item.product_id)
          return product && product.supplier_id === supplierId
        }),
      )
    } else {
      setFilteredProducts([])
    }
  }, [supplierId, products])

  async function loadData() {
    try {
      const [suppliersRes, productsRes] = await Promise.all([
        supabase.from("suppliers").select("*").eq("status", "active").order("company_name"),
        supabase.from("products").select("*").eq("status", "active").order("name"),
      ])

      if (suppliersRes.error) throw suppliersRes.error
      if (productsRes.error) throw productsRes.error

      setSuppliers(suppliersRes.data || [])
      setProducts(productsRes.data || [])
    } catch (error) {
      console.error("[v0] Error loading data:", error)
      toast.error("Error al cargar datos")
    } finally {
      setLoading(false)
    }
  }

  function addItem() {
    setItems([
      ...items,
      {
        product_id: "",
        product_name: "",
        quantity: 1,
        unit_price: 0,
        subtotal: 0,
        description: "",
        tax_rate: 0.19,
        tax_amount: 0,
        total: 0,
      },
    ])
  }

  function removeItem(index: number) {
    setItems(items.filter((_, i) => i !== index))
  }

  function updateItem(index: number, field: keyof OrderItem, value: any) {
    const newItems = [...items]
    newItems[index] = { ...newItems[index], [field]: value }

    if (field === "product_id") {
      const product = products.find((p) => p.id === value)
      if (product) {
        newItems[index].product_name = product.name
        newItems[index].unit_price = product.purchase_price
        newItems[index].description = product.name
        newItems[index].tax_rate = 0.19

        const subtotal = product.purchase_price * newItems[index].quantity
        const taxAmount = subtotal * 0.19
        const total = subtotal + taxAmount

        newItems[index].subtotal = subtotal
        newItems[index].tax_amount = taxAmount
        newItems[index].total = total
      }
    }

    if (field === "quantity" || field === "unit_price") {
      const subtotal = newItems[index].unit_price * newItems[index].quantity
      const taxAmount = subtotal * newItems[index].tax_rate
      const total = subtotal + taxAmount

      newItems[index].subtotal = subtotal
      newItems[index].tax_amount = taxAmount
      newItems[index].total = total
    }

    setItems(newItems)
  }

  const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0)
  const taxAmount = subtotal * 0.19 // 19% IVA
  const totalAmount = subtotal + taxAmount

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (!supplierId) {
      toast.error("Selecciona un proveedor")
      return
    }

    if (items.length === 0) {
      toast.error("Agrega al menos un producto")
      return
    }

    if (items.some((item) => !item.product_id || item.quantity <= 0)) {
      toast.error("Completa todos los productos")
      return
    }

    setSaving(true)

    try {
      const { count } = await supabase.from("purchase_orders").select("*", { count: "exact", head: true })
      const orderNumber = `PO-${String((count || 0) + 1).padStart(6, "0")}`

      const {
        data: { user },
      } = await supabase.auth.getUser()

      const { data: order, error: orderError } = await supabase
        .from("purchase_orders")
        .insert({
          order_number: orderNumber,
          supplier_id: supplierId,
          order_date: orderDate,
          expected_date: expectedDate,
          subtotal: subtotal,
          tax_amount: taxAmount,
          total_amount: totalAmount,
          status: "draft",
          payment_status: "pending",
          paid_amount: 0,
          notes: notes || null,
        })
        .select()
        .single()

      if (orderError) throw orderError

      const itemsToInsert = items.map((item) => ({
        order_id: order.id,
        product_id: item.product_id,
        description: item.description || item.product_name,
        quantity: item.quantity,
        unit_price: item.unit_price,
        tax_rate: item.tax_rate,
        subtotal: item.subtotal,
        tax_amount: item.tax_amount,
        total: item.total,
        received_quantity: 0,
      }))

      const { error: itemsError } = await supabase.from("purchase_order_items").insert(itemsToInsert)

      if (itemsError) throw itemsError

      console.log("[v0] Orden de compra creada. El stock se actualizará al marcar como recibida.")

      toast.success("Orden de compra creada exitosamente")
      router.push("/dashboard/purchases")
    } catch (error) {
      console.error("[v0] Error creating purchase order:", error)
      toast.error("Error al crear la orden de compra")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-muted-foreground">Cargando...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" asChild>
          <Link href="/dashboard/purchases">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Nueva Orden de Compra</h1>
          <p className="text-muted-foreground">Crea una nueva orden de compra a proveedores</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Información de la Orden</CardTitle>
            <CardDescription>Datos básicos de la orden de compra</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="supplier">Proveedor *</Label>
                <Select value={supplierId} onValueChange={setSupplierId} required>
                  <SelectTrigger id="supplier">
                    <SelectValue placeholder="Selecciona un proveedor" />
                  </SelectTrigger>
                  <SelectContent>
                    {suppliers.map((supplier) => (
                      <SelectItem key={supplier.id} value={supplier.id}>
                        {supplier.company_name} - {supplier.supplier_code}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {!supplierId && (
                  <p className="text-xs text-muted-foreground">Selecciona un proveedor para ver sus productos</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="order_date">Fecha de Orden *</Label>
                <Input
                  id="order_date"
                  type="date"
                  value={orderDate}
                  onChange={(e) => setOrderDate(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="expected_date">Fecha Esperada de Entrega *</Label>
                <Input
                  id="expected_date"
                  type="date"
                  value={expectedDate}
                  onChange={(e) => setExpectedDate(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notas</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Notas adicionales sobre la orden..."
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Productos</CardTitle>
                <CardDescription>Agrega los productos a ordenar</CardDescription>
              </div>
              <Button type="button" onClick={addItem} size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Agregar Producto
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {items.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No hay productos agregados. Haz clic en "Agregar Producto" para comenzar.
              </div>
            ) : (
              <div className="space-y-4">
                {items.map((item, index) => (
                  <div key={index} className="flex gap-4 items-end p-4 border rounded-lg">
                    <div className="flex-1 space-y-2">
                      <Label>Producto *</Label>
                      <Select
                        value={item.product_id}
                        onValueChange={(value) => updateItem(index, "product_id", value)}
                        required
                        disabled={!supplierId}
                      >
                        <SelectTrigger>
                          <SelectValue
                            placeholder={supplierId ? "Selecciona un producto" : "Primero selecciona un proveedor"}
                          />
                        </SelectTrigger>
                        <SelectContent>
                          {filteredProducts.length === 0 ? (
                            <div className="p-2 text-sm text-muted-foreground">No hay productos de este proveedor</div>
                          ) : (
                            filteredProducts.map((product) => (
                              <SelectItem key={product.id} value={product.id}>
                                {product.name} - ${product.purchase_price.toLocaleString("es-CO")}
                              </SelectItem>
                            ))
                          )}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="w-24 space-y-2">
                      <Label>Cantidad *</Label>
                      <Input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => updateItem(index, "quantity", Number.parseInt(e.target.value) || 0)}
                        required
                      />
                    </div>

                    <div className="w-32 space-y-2">
                      <Label>Precio Unit.</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={item.unit_price}
                        onChange={(e) => updateItem(index, "unit_price", Number.parseFloat(e.target.value) || 0)}
                        required
                      />
                    </div>

                    <div className="w-32 space-y-2">
                      <Label>Subtotal</Label>
                      <Input value={`$${item.subtotal.toLocaleString("es-CO")}`} disabled />
                    </div>

                    <Button type="button" variant="destructive" size="icon" onClick={() => removeItem(index)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {items.length > 0 && (
              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Subtotal:</span>
                  <span>
                    ${subtotal.toLocaleString("es-CO", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>IVA (19%):</span>
                  <span>
                    ${taxAmount.toLocaleString("es-CO", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between text-lg font-bold">
                  <span>Total:</span>
                  <span>
                    ${totalAmount.toLocaleString("es-CO", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex justify-end gap-4">
          <Button type="button" variant="outline" asChild>
            <Link href="/dashboard/purchases">Cancelar</Link>
          </Button>
          <Button type="submit" disabled={saving || items.length === 0}>
            {saving ? "Guardando..." : "Crear Orden de Compra"}
          </Button>
        </div>
      </form>
    </div>
  )
}
