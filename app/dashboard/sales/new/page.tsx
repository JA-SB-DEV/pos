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
import { useCurrencyFormat } from "@/hooks/use-currency-format"

interface Customer {
  id: string
  customer_code: string
  contact_name: string
  company_name: string
  customer_type: string
  email: string
  phone: string
}

interface Product {
  id: string
  product_code: string
  name: string
  sale_price: number
  stock_quantity: number
}

interface InvoiceItem {
  product_id: string
  product_name: string
  quantity: number
  unit_price: number
  subtotal: number
  description: string
  discount_percent: number
  tax_rate: number
  tax_amount: number
  total: number
}

interface Currency {
  code: string
  name: string
  symbol: string
}

export default function NewSalesPage() {
  const router = useRouter()
  const supabase = createBrowserClient()
  const { formatCOP } = useCurrencyFormat()

  const [customers, setCustomers] = useState<Customer[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [currencies, setCurrencies] = useState<Currency[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [selectedCurrency, setSelectedCurrency] = useState('COP')
  const [exchangeRate, setExchangeRate] = useState(1)

  // Form state
  const [customerId, setCustomerId] = useState("")
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split("T")[0])
  const [dueDate, setDueDate] = useState(() => {
    const date = new Date()
    date.setDate(date.getDate() + 30)
    return date.toISOString().split("T")[0]
  })
  const [notes, setNotes] = useState("")
  const [items, setItems] = useState<InvoiceItem[]>([])

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    if (selectedCurrency !== 'COP') {
      loadExchangeRate()
    } else {
      setExchangeRate(1)
    }
  }, [selectedCurrency])

  async function loadData() {
    try {
      const [customersRes, productsRes, currenciesRes] = await Promise.all([
        supabase.from("customers").select("*").eq("status", "active").order("contact_name"),
        supabase.from("products").select("*").eq("status", "active").order("name"),
        supabase.from("currencies").select("code, name, symbol").eq("is_active", true),
      ])

      if (customersRes.error) throw customersRes.error
      if (productsRes.error) throw productsRes.error
      if (currenciesRes.error) throw currenciesRes.error

      setCustomers(customersRes.data || [])
      setProducts(productsRes.data || [])
      setCurrencies(currenciesRes.data || [])
    } catch (error) {
      console.error("Error loading data:", error)
      toast.error("Error al cargar datos")
    } finally {
      setLoading(false)
    }
  }

  async function loadExchangeRate() {
    try {
      const { data } = await supabase
        .from('exchange_rates')
        .select('rate')
        .eq('from_currency_code', 'COP')
        .eq('to_currency_code', selectedCurrency)
        .order('effective_date', { ascending: false })
        .limit(1)
        .single()
      
      if (data) {
        setExchangeRate(data.rate)
      }
    } catch (error) {
      console.error("Error loading exchange rate:", error)
      toast.error("Error al cargar tasa de cambio")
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
        discount_percent: 0,
        tax_rate: 0.19,
        tax_amount: 0,
        total: 0,
      },
    ])
  }

  function removeItem(index: number) {
    setItems(items.filter((_, i) => i !== index))
  }

  function updateItem(index: number, field: keyof InvoiceItem, value: any) {
    const newItems = [...items]
    newItems[index] = { ...newItems[index], [field]: value }

    // If product changed, update price
    if (field === "product_id") {
      const product = products.find((p) => p.id === value)
      if (product) {
        newItems[index].product_name = product.name
        newItems[index].unit_price = product.sale_price
        newItems[index].subtotal = product.sale_price * newItems[index].quantity
        newItems[index].description = product.name
        newItems[index].discount_percent = 0
        newItems[index].tax_rate = 0.19
        newItems[index].tax_amount = product.sale_price * newItems[index].quantity * 0.19
        newItems[index].total = product.sale_price * newItems[index].quantity * 1.19
      }
    }

    // If quantity or price changed, recalculate subtotal, tax_amount, and total
    if (field === "quantity" || field === "unit_price") {
      newItems[index].subtotal = newItems[index].unit_price * newItems[index].quantity
      newItems[index].tax_amount = newItems[index].subtotal * newItems[index].tax_rate
      newItems[index].total = newItems[index].subtotal + newItems[index].tax_amount
    }

    setItems(newItems)
  }

  const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0)
  const taxAmount = subtotal * 0.19 // 19% IVA
  const totalAmount = subtotal + taxAmount
  
  const foreignCurrencyTotal = selectedCurrency !== 'COP' ? totalAmount * exchangeRate : totalAmount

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
      for (const item of items) {
        const { data: product } = await supabase
          .from("products")
          .select("stock_quantity, name")
          .eq("id", item.product_id)
          .single()

        if (product && product.stock_quantity < item.quantity) {
          toast.error(`Stock insuficiente para ${product.name}. Disponible: ${product.stock_quantity}`)
          setSaving(false)
          return
        }
      }

      // Generate invoice number
      const { count } = await supabase.from("sales_invoices").select("*", { count: "exact", head: true })

      const invoiceNumber = `INV-${String((count || 0) + 1).padStart(6, "0")}`

      const {
        data: { user },
      } = await supabase.auth.getUser()

      const { data: invoice, error: invoiceError } = await supabase
        .from("sales_invoices")
        .insert({
          invoice_number: invoiceNumber,
          customer_id: customerId,
          invoice_date: invoiceDate,
          due_date: dueDate,
          subtotal: subtotal,
          tax_amount: taxAmount,
          total_amount: totalAmount,
          currency_code: 'COP',
          status: "pending",
          payment_status: "pending",
          notes: notes || null,
        })
        .select()
        .single()

      if (invoiceError) throw invoiceError

      const itemsToInsert = items.map((item) => {
        const itemTaxRate = 0.19
        const itemDiscountPercent = 0
        const itemSubtotal = item.subtotal
        const itemTaxAmount = itemSubtotal * itemTaxRate
        const itemTotal = itemSubtotal + itemTaxAmount

        return {
          invoice_id: invoice.id,
          product_id: item.product_id,
          description: item.product_name,
          quantity: item.quantity,
          unit_price: item.unit_price,
          discount_percent: itemDiscountPercent,
          subtotal: itemSubtotal,
          tax_rate: itemTaxRate,
          tax_amount: itemTaxAmount,
          total: itemTotal,
        }
      })

      const { error: itemsError } = await supabase.from("sales_invoice_items").insert(itemsToInsert)

      if (itemsError) throw itemsError

      for (const item of items) {
        const { error: movementError } = await supabase.rpc("create_inventory_movement", {
          p_product_id: item.product_id,
          p_movement_type: "sale",
          p_quantity: item.quantity,
          p_unit_cost: item.unit_price,
          p_reference_id: invoice.id,
          p_reference_type: "sale",
          p_notes: `Venta - Factura ${invoiceNumber}`,
          p_user_id: user?.id || null,
        })

        if (movementError) {
          console.error("Error creating inventory movement:", movementError)
        }
      }

      toast.success("Factura creada exitosamente")
      router.push(`/dashboard/sales/invoice/${invoice.id}`)
    } catch (error) {
      console.error("Error creating invoice:", error)
      toast.error("Error al crear la factura")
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
          <Link href="/dashboard/sales">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Nueva Factura de Venta</h1>
          <p className="text-muted-foreground">Crea una nueva factura para tus clientes</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Información de la Factura</CardTitle>
            <CardDescription>Datos básicos de la factura</CardDescription>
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
                        {customer.company_name || customer.contact_name} - {customer.customer_code}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="currency">Moneda *</Label>
                <Select value={selectedCurrency} onValueChange={setSelectedCurrency} required>
                  <SelectTrigger id="currency">
                    <SelectValue placeholder="Selecciona moneda" />
                  </SelectTrigger>
                  <SelectContent>
                    {currencies.map((currency) => (
                      <SelectItem key={currency.code} value={currency.code}>
                        {currency.code} - {currency.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="invoice_date">Fecha de Emisión *</Label>
                <Input
                  id="invoice_date"
                  type="date"
                  value={invoiceDate}
                  onChange={(e) => setInvoiceDate(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="due_date">Fecha de Vencimiento *</Label>
                <Input
                  id="due_date"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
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
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Productos</CardTitle>
                <CardDescription>Agrega los productos a facturar</CardDescription>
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

                    <div className="w-32 space-y-2">
                      <Label>Subtotal</Label>
                      <Input value={formatCOP(item.subtotal)} disabled />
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
                  <span>{formatCOP(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>IVA (19%):</span>
                  <span>{formatCOP(taxAmount)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold">
                  <span>Total:</span>
                  <div className="text-right">
                    <div>{formatCOP(totalAmount)}</div>
                    {selectedCurrency !== 'COP' && exchangeRate > 0 && (
                      <div className="text-sm text-muted-foreground font-normal">
                        ≈ {selectedCurrency} ${foreignCurrencyTotal.toLocaleString("es-CO", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex justify-end gap-4">
          <Button type="button" variant="outline" asChild>
            <Link href="/dashboard/sales">Cancelar</Link>
          </Button>
          <Button type="submit" disabled={saving || items.length === 0}>
            {saving ? "Guardando..." : "Crear Factura"}
          </Button>
        </div>
      </form>
    </div>
  )
}
