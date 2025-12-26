"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useRouter } from 'next/navigation'
import { createBrowserClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { ArrowLeft, Plus, Trash2 } from 'lucide-react'
import Link from "next/link"
import { toast } from "sonner"

interface Customer {
  id: string
  customer_code: string
  contact_name: string
  company_name: string
}

interface Product {
  id: string
  product_code: string
  name: string
  sale_price: number
}

interface QuoteItem {
  product_id: string
  product_name: string
  quantity: number
  unit_price: number
  discount_percent: number
  subtotal: number
  tax_rate: number
  tax_amount: number
  total: number
}

export default function NewQuotePage() {
  const router = useRouter()
  const supabase = createBrowserClient()

  const [customers, setCustomers] = useState<Customer[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [customerId, setCustomerId] = useState("")
  const [quoteDate, setQuoteDate] = useState(new Date().toISOString().split("T")[0])
  const [validUntil, setValidUntil] = useState(() => {
    const date = new Date()
    date.setDate(date.getDate() + 30)
    return date.toISOString().split("T")[0]
  })
  const [notes, setNotes] = useState("")
  const [termsAndConditions, setTermsAndConditions] = useState("")
  const [items, setItems] = useState<QuoteItem[]>([])

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    try {
      console.log("[v0] Loading customers and products...")
      
      const [customersRes, productsRes] = await Promise.all([
        supabase.from("customers").select("*").eq("status", "active").order("contact_name"),
        supabase.from("products").select("*").eq("status", "active").order("name"),
      ])

      if (customersRes.error) {
        console.error("[v0] Error loading customers:", customersRes.error)
        throw customersRes.error
      }
      if (productsRes.error) {
        console.error("[v0] Error loading products:", productsRes.error)
        throw productsRes.error
      }

      console.log("[v0] Loaded customers:", customersRes.data?.length)
      console.log("[v0] Loaded products:", productsRes.data?.length)

      setCustomers(customersRes.data || [])
      setProducts(productsRes.data || [])
    } catch (error) {
      console.error("[v0] Error loading data:", error)
      toast.error("Error al cargar datos. Por favor recarga la página.")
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
        discount_percent: 0,
        subtotal: 0,
        tax_rate: 0.19,
        tax_amount: 0,
        total: 0,
      },
    ])
  }

  function removeItem(index: number) {
    setItems(items.filter((_, i) => i !== index))
  }

  function updateItem(index: number, field: keyof QuoteItem, value: any) {
    const newItems = [...items]
    newItems[index] = { ...newItems[index], [field]: value }

    if (field === "product_id") {
      const product = products.find((p) => p.id === value)
      if (product) {
        newItems[index].product_name = product.name
        newItems[index].unit_price = product.sale_price
      }
    }

    // Recalculate totals
    const item = newItems[index]
    item.subtotal = item.unit_price * item.quantity
    const discountAmount = item.subtotal * (item.discount_percent / 100)
    const afterDiscount = item.subtotal - discountAmount
    item.tax_amount = afterDiscount * item.tax_rate
    item.total = afterDiscount + item.tax_amount

    setItems(newItems)
  }

  const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0)
  const discountAmount = items.reduce((sum, item) => sum + (item.subtotal * item.discount_percent) / 100, 0)
  const taxAmount = items.reduce((sum, item) => sum + item.tax_amount, 0)
  const totalAmount = items.reduce((sum, item) => sum + item.total, 0)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (!customerId) {
      toast.error("Selecciona un cliente")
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
      const { count } = await supabase.from("quotes").select("*", { count: "exact", head: true })
      const quoteNumber = `COT-${String((count || 0) + 1).padStart(6, "0")}`

      const {
        data: { user },
      } = await supabase.auth.getUser()

      const { data: quote, error: quoteError } = await supabase
        .from("quotes")
        .insert({
          quote_number: quoteNumber,
          customer_id: customerId,
          quote_date: quoteDate,
          valid_until: validUntil,
          subtotal: subtotal,
          discount_amount: discountAmount,
          tax_amount: taxAmount,
          total_amount: totalAmount,
          status: "pending",
          notes: notes || null,
          terms_and_conditions: termsAndConditions || null,
          created_by: user?.id,
        })
        .select()
        .single()

      if (quoteError) throw quoteError

      const itemsToInsert = items.map((item) => ({
        quote_id: quote.id,
        product_id: item.product_id,
        description: item.product_name,
        quantity: item.quantity,
        unit_price: item.unit_price,
        discount_percent: item.discount_percent,
        subtotal: item.subtotal,
        tax_rate: item.tax_rate,
        tax_amount: item.tax_amount,
        total: item.total,
      }))

      const { error: itemsError } = await supabase.from("quote_items").insert(itemsToInsert)

      if (itemsError) throw itemsError

      toast.success("Cotización creada exitosamente")
      router.push(`/dashboard/quotes/${quote.id}`)
    } catch (error) {
      console.error("Error creating quote:", error)
      toast.error("Error al crear la cotización")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <div className="text-lg text-muted-foreground">Cargando datos...</div>
        <Button variant="outline" onClick={() => {
          setLoading(true)
          loadData()
        }}>
          Reintentar
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" asChild>
          <Link href="/dashboard/quotes">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Nueva Cotización</h1>
          <p className="text-muted-foreground">Crea una nueva cotización para tus clientes</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Información de la Cotización</CardTitle>
            <CardDescription>Datos básicos de la cotización</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="customer">Cliente *</Label>
                <Select value={customerId} onValueChange={setCustomerId} required>
                  <SelectTrigger id="customer">
                    <SelectValue placeholder="Selecciona un cliente" />
                  </SelectTrigger>
                  <SelectContent>
                    {customers.map((customer) => (
                      <SelectItem key={customer.id} value={customer.id}>
                        {customer.company_name || customer.contact_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="quote_date">Fecha de Cotización *</Label>
                <Input
                  id="quote_date"
                  type="date"
                  value={quoteDate}
                  onChange={(e) => setQuoteDate(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="valid_until">Válida Hasta *</Label>
                <Input
                  id="valid_until"
                  type="date"
                  value={validUntil}
                  onChange={(e) => setValidUntil(e.target.value)}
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
                placeholder="Notas adicionales..."
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="terms">Términos y Condiciones</Label>
              <Textarea
                id="terms"
                value={termsAndConditions}
                onChange={(e) => setTermsAndConditions(e.target.value)}
                placeholder="Términos y condiciones de la cotización..."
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
                <CardDescription>Agrega los productos a cotizar</CardDescription>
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
                  <div key={index} className="flex flex-wrap gap-4 items-end p-4 border rounded-lg">
                    <div className="flex-1 min-w-[200px] space-y-2">
                      <Label>Producto *</Label>
                      <Select
                        value={item.product_id}
                        onValueChange={(value) => updateItem(index, "product_id", value)}
                        required
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Selecciona un producto" />
                        </SelectTrigger>
                        <SelectContent>
                          {products.map((product) => (
                            <SelectItem key={product.id} value={product.id}>
                              {product.name} - ${product.sale_price.toLocaleString("es-CO")}
                            </SelectItem>
                          ))}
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

                    <div className="w-24 space-y-2">
                      <Label>Desc. %</Label>
                      <Input
                        type="number"
                        min="0"
                        max="100"
                        step="0.01"
                        value={item.discount_percent}
                        onChange={(e) => updateItem(index, "discount_percent", Number.parseFloat(e.target.value) || 0)}
                      />
                    </div>

                    <div className="w-32 space-y-2">
                      <Label>Total</Label>
                      <Input value={`$${item.total.toLocaleString("es-CO")}`} disabled />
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
                  <span>${subtotal.toLocaleString("es-CO", { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Descuento:</span>
                  <span>-${discountAmount.toLocaleString("es-CO", { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>IVA:</span>
                  <span>${taxAmount.toLocaleString("es-CO", { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between text-lg font-bold">
                  <span>Total:</span>
                  <span>${totalAmount.toLocaleString("es-CO", { minimumFractionDigits: 2 })}</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex justify-end gap-4">
          <Button type="button" variant="outline" asChild>
            <Link href="/dashboard/quotes">Cancelar</Link>
          </Button>
          <Button type="submit" disabled={saving || items.length === 0}>
            {saving ? "Guardando..." : "Crear Cotización"}
          </Button>
        </div>
      </form>
    </div>
  )
}
