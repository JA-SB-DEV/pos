"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { useToast } from "@/hooks/use-toast"
import { createClient } from "@/lib/supabase/client"
import { Loader2, Plus, Trash2 } from "lucide-react"

interface Invoice {
  id: string
  invoice_number: string
  invoice_date: string
  total_amount: number
  customers: {
    company_name: string
    contact_name: string
  } | null
}

interface ReturnItem {
  product_id: string
  product_name: string
  invoice_item_id: string
  quantity: number
  max_quantity: number
  unit_price: number
  tax_rate: number
  return_to_inventory: boolean
  current_stock: number
}

export function NewReturnForm({ invoices }: { invoices: Invoice[] }) {
  const router = useRouter()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [selectedInvoiceId, setSelectedInvoiceId] = useState("")
  const [invoiceItems, setInvoiceItems] = useState<any[]>([])
  const [returnItems, setReturnItems] = useState<ReturnItem[]>([])
  const [reason, setReason] = useState("")
  const [reasonDescription, setReasonDescription] = useState("")
  const [notes, setNotes] = useState("")

  const loadInvoiceItems = async (invoiceId: string) => {
    const supabase = createClient()
    const { data, error } = await supabase
      .from("sales_invoice_items")
      .select("*, products(name, stock_quantity)")
      .eq("invoice_id", invoiceId)

    if (error) {
      console.error("[v0] Error loading invoice items:", error)
      toast({
        title: "Error",
        description: "No se pudieron cargar los items de la factura",
        variant: "destructive",
      })
      return
    }

    setInvoiceItems(data || [])
  }

  const handleInvoiceChange = (invoiceId: string) => {
    setSelectedInvoiceId(invoiceId)
    setReturnItems([])
    if (invoiceId) {
      loadInvoiceItems(invoiceId)
    } else {
      setInvoiceItems([])
    }
  }

  const addReturnItem = (item: any) => {
    const existingItem = returnItems.find((ri) => ri.invoice_item_id === item.id)
    if (existingItem) {
      toast({
        title: "Item ya agregado",
        description: "Este producto ya está en la lista de devolución",
        variant: "destructive",
      })
      return
    }

    const currentStock = item.products?.stock_quantity || 0

    setReturnItems([
      ...returnItems,
      {
        product_id: item.product_id,
        product_name: item.products?.name || "Producto",
        invoice_item_id: item.id,
        quantity: 1,
        max_quantity: item.quantity,
        unit_price: item.unit_price,
        tax_rate: item.tax_rate,
        return_to_inventory: true,
        current_stock: currentStock,
      },
    ])
  }

  const updateReturnItem = (index: number, field: keyof ReturnItem, value: any) => {
    const updated = [...returnItems]

    if (field === "quantity") {
      const maxQty = updated[index].max_quantity
      if (value > maxQty) {
        toast({
          title: "Cantidad inválida",
          description: `La cantidad máxima a devolver es ${maxQty}`,
          variant: "destructive",
        })
        return
      }
      if (value < 1) {
        value = 1
      }
    }

    updated[index] = { ...updated[index], [field]: value }
    setReturnItems(updated)
  }

  const removeReturnItem = (index: number) => {
    setReturnItems(returnItems.filter((_, i) => i !== index))
  }

  const calculateTotals = () => {
    let subtotal = 0
    let taxAmount = 0

    returnItems.forEach((item) => {
      const itemSubtotal = item.quantity * item.unit_price
      const itemTax = itemSubtotal * (item.tax_rate / 100)
      subtotal += itemSubtotal
      taxAmount += itemTax
    })

    return {
      subtotal,
      taxAmount,
      total: subtotal + taxAmount,
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!selectedInvoiceId) {
      toast({
        title: "Error",
        description: "Debes seleccionar una factura",
        variant: "destructive",
      })
      return
    }

    if (returnItems.length === 0) {
      toast({
        title: "Error",
        description: "Debes agregar al menos un producto a devolver",
        variant: "destructive",
      })
      return
    }

    if (!reason) {
      toast({
        title: "Error",
        description: "Debes seleccionar un motivo de devolución",
        variant: "destructive",
      })
      return
    }

    setLoading(true)

    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        throw new Error("Usuario no autenticado")
      }

      // Obtener información de la factura
      const { data: invoice } = await supabase
        .from("sales_invoices")
        .select("customer_id, currency_code")
        .eq("id", selectedInvoiceId)
        .single()

      if (!invoice) {
        throw new Error("Factura no encontrada")
      }

      const totals = calculateTotals()

      // Generar número de nota de crédito
      const { data: lastCreditNote } = await supabase
        .from("credit_notes")
        .select("credit_note_number")
        .order("created_at", { ascending: false })
        .limit(1)
        .single()

      const lastNumber = lastCreditNote?.credit_note_number?.match(/\d+$/)?.[0] || "0"
      const creditNoteNumber = `NC-${String(Number.parseInt(lastNumber) + 1).padStart(6, "0")}`

      console.log("[v0] Creating credit note:", {
        creditNoteNumber,
        customerId: invoice.customer_id,
        invoiceId: selectedInvoiceId,
        reason,
        total: totals.total,
      })

      const validReasons = ["defective", "wrong_item", "damaged", "not_as_described", "customer_request", "other"]
      const validatedReason = validReasons.includes(reason) ? reason : "other"

      const { data: creditNote, error: creditNoteError } = await supabase
        .from("credit_notes")
        .insert({
          credit_note_number: creditNoteNumber,
          credit_note_date: new Date().toISOString().split("T")[0],
          customer_id: invoice.customer_id,
          invoice_id: selectedInvoiceId,
          reason: validatedReason, // Usar el reason validado
          reason_description: reasonDescription,
          subtotal: totals.subtotal,
          tax_amount: totals.taxAmount,
          total_amount: totals.total,
          currency_code: invoice.currency_code || "COP",
          status: "pending",
          applied_to_invoice: false,
          notes,
          created_by: user.id,
        })
        .select()
        .single()

      if (creditNoteError) {
        console.error("[v0] Credit note error:", creditNoteError)
        throw new Error(`Error al crear nota de crédito: ${creditNoteError.message}`)
      }

      // Crear los items de la nota de crédito
      const creditNoteItems = returnItems.map((item) => {
        const itemSubtotal = item.quantity * item.unit_price
        const itemTax = itemSubtotal * (item.tax_rate / 100)
        const itemTotal = itemSubtotal + itemTax

        return {
          credit_note_id: creditNote.id,
          invoice_item_id: item.invoice_item_id,
          product_id: item.product_id,
          description: item.product_name,
          quantity: item.quantity,
          unit_price: item.unit_price,
          subtotal: itemSubtotal,
          tax_rate: item.tax_rate,
          tax_amount: itemTax,
          total: itemTotal,
          return_to_inventory: item.return_to_inventory,
        }
      })

      console.log("[v0] Creating credit note items:", creditNoteItems.length)

      const { error: itemsError } = await supabase.from("credit_note_items").insert(creditNoteItems)

      if (itemsError) {
        console.error("[v0] Credit note items error:", itemsError)
        throw new Error(`Error al crear items de devolución: ${itemsError.message}`)
      }

      toast({
        title: "Devolución creada",
        description: `Nota de crédito ${creditNoteNumber} creada exitosamente`,
      })

      router.push(`/dashboard/returns`)
      router.refresh()
    } catch (error: any) {
      console.error("[v0] Error creating return:", {
        message: error.message,
        error: error,
        stack: error.stack,
      })
      toast({
        title: "Error al crear devolución",
        description: error.message || "Ocurrió un error inesperado. Revisa la consola para más detalles.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const totals = calculateTotals()
  const selectedInvoice = invoices.find((inv) => inv.id === selectedInvoiceId)

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="invoice">Factura *</Label>
              <Select value={selectedInvoiceId} onValueChange={handleInvoiceChange}>
                <SelectTrigger id="invoice">
                  <SelectValue placeholder="Selecciona una factura" />
                </SelectTrigger>
                <SelectContent>
                  {invoices.map((invoice) => (
                    <SelectItem key={invoice.id} value={invoice.id}>
                      {invoice.invoice_number} - {invoice.customers?.company_name || invoice.customers?.contact_name} -
                      ${invoice.total_amount.toLocaleString("es-CO")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="date">Fecha de Devolución</Label>
              <Input id="date" type="date" defaultValue={new Date().toISOString().split("T")[0]} disabled />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="reason">Motivo de Devolución *</Label>
            <Select value={reason} onValueChange={setReason}>
              <SelectTrigger id="reason">
                <SelectValue placeholder="Selecciona un motivo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="defective">Producto defectuoso</SelectItem>
                <SelectItem value="damaged">Producto dañado</SelectItem>
                <SelectItem value="wrong_item">Producto equivocado</SelectItem>
                <SelectItem value="not_as_described">No es como se describió</SelectItem>
                <SelectItem value="customer_request">Solicitud del cliente</SelectItem>
                <SelectItem value="other">Otro</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="reason_description">Descripción del Motivo</Label>
            <Textarea
              id="reason_description"
              value={reasonDescription}
              onChange={(e) => setReasonDescription(e.target.value)}
              placeholder="Describe el motivo de la devolución con más detalle..."
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notas Adicionales</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Notas internas sobre la devolución..."
              rows={2}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Productos a Devolver</h3>
            {selectedInvoiceId && invoiceItems.length > 0 && (
              <Select
                onValueChange={(itemId) => {
                  const item = invoiceItems.find((i) => i.id === itemId)
                  if (item) addReturnItem(item)
                }}
              >
                <SelectTrigger className="w-[300px]">
                  <Plus className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Agregar producto" />
                </SelectTrigger>
                <SelectContent>
                  {invoiceItems.map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.products?.name} (Cant: {item.quantity})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          {returnItems.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              {selectedInvoiceId
                ? "Agrega productos a devolver desde el menú desplegable"
                : "Selecciona una factura primero"}
            </div>
          ) : (
            <div className="space-y-4">
              {returnItems.map((item, index) => (
                <div key={index} className="flex items-start gap-4 p-4 border rounded-lg">
                  <div className="flex-1 space-y-3">
                    <div className="font-medium">{item.product_name}</div>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label>Cantidad a Devolver</Label>
                        <Input
                          type="number"
                          min="1"
                          max={item.max_quantity}
                          value={item.quantity}
                          onChange={(e) => updateReturnItem(index, "quantity", Number.parseInt(e.target.value) || 1)}
                        />
                        <p className="text-xs text-muted-foreground">Máx: {item.max_quantity}</p>
                      </div>
                      <div className="space-y-2">
                        <Label>Precio Unitario</Label>
                        <Input type="text" value={`$${item.unit_price.toLocaleString("es-CO")}`} disabled />
                      </div>
                      <div className="space-y-2">
                        <Label>Total</Label>
                        <Input
                          type="text"
                          value={`$${(item.quantity * item.unit_price * (1 + item.tax_rate / 100)).toLocaleString("es-CO")}`}
                          disabled
                        />
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id={`return-${index}`}
                        checked={item.return_to_inventory}
                        onCheckedChange={(checked) => updateReturnItem(index, "return_to_inventory", checked)}
                      />
                      <label htmlFor={`return-${index}`} className="text-sm cursor-pointer">
                        Devolver al inventario
                      </label>
                    </div>
                  </div>
                  <Button type="button" variant="ghost" size="sm" onClick={() => removeReturnItem(index)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {returnItems.length > 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span className="font-medium">${totals.subtotal.toLocaleString("es-CO")}</span>
              </div>
              <div className="flex justify-between">
                <span>IVA:</span>
                <span className="font-medium">${totals.taxAmount.toLocaleString("es-CO")}</span>
              </div>
              <div className="flex justify-between text-lg font-bold pt-2 border-t">
                <span>Total a Devolver:</span>
                <span>${totals.total.toLocaleString("es-CO")}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => router.push("/dashboard/returns")} disabled={loading}>
          Cancelar
        </Button>
        <Button type="submit" disabled={loading || returnItems.length === 0}>
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Crear Devolución
        </Button>
      </div>
    </form>
  )
}
