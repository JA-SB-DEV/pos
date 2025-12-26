"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createBrowserClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"

type PurchaseOrder = {
  id: string
  order_number: string
  total_amount: number
  paid_amount: number
  suppliers: { company_name: string }
}

type Supplier = {
  id: string
  company_name: string
}

export function NewSupplierPaymentForm({
  purchaseOrders,
  suppliers,
}: {
  purchaseOrders: PurchaseOrder[]
  suppliers: Supplier[]
}) {
  const router = useRouter()
  const { toast } = useToast()
  const supabase = createBrowserClient()

  const [formData, setFormData] = useState({
    purchase_order_id: "",
    supplier_id: "",
    payment_date: new Date().toISOString().split("T")[0],
    amount: "",
    payment_method: "bank_transfer",
    reference: "",
    notes: "",
    expense_category: "office_supplies", // Categoría por defecto para el gasto
  })
  const [createExpense, setCreateExpense] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const selectedOrder = purchaseOrders.find((po) => po.id === formData.purchase_order_id)
  const pendingAmount = selectedOrder ? Number(selectedOrder.total_amount) - Number(selectedOrder.paid_amount || 0) : 0

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const { data: user } = await supabase.auth.getUser()
      if (!user.user) throw new Error("No authenticated user")

      const { data: paymentNumberData, error: rpcError } = await supabase.rpc("generate_supplier_payment_number")

      if (rpcError) {
        console.error("[v0] Error generating payment number:", rpcError)
        throw new Error("No se pudo generar el número de pago")
      }

      console.log("[v0] Generated payment number:", paymentNumberData)

      const purchaseOrderId = formData.purchase_order_id === "none" ? null : formData.purchase_order_id
      const paymentAmount = Number.parseFloat(formData.amount)

      const { error: paymentError } = await supabase.from("supplier_payments").insert({
        payment_number: paymentNumberData,
        purchase_order_id: purchaseOrderId,
        supplier_id: formData.supplier_id,
        payment_date: formData.payment_date,
        amount: paymentAmount,
        payment_method: formData.payment_method,
        reference: formData.reference || null,
        notes: formData.notes || null,
        status: "completed",
        created_by: user.user.id,
      })

      if (paymentError) throw paymentError

      if (createExpense) {
        // Generar número de gasto
        const { count } = await supabase.from("expenses").select("*", { count: "exact", head: true })
        const nextNumber = (count || 0) + 1
        const year = new Date().getFullYear()
        const expenseNumber = `EXP-${year}-${nextNumber.toString().padStart(5, "0")}`

        // Obtener información del proveedor para la descripción
        const supplier = suppliers.find((s) => s.id === formData.supplier_id)
        const description = selectedOrder
          ? `Pago de orden de compra ${selectedOrder.order_number} a ${supplier?.company_name}`
          : `Pago a proveedor ${supplier?.company_name}`

        // Insertar gasto
        const { error: expenseError } = await supabase.from("expenses").insert({
          expense_number: expenseNumber,
          description: description,
          category: formData.expense_category,
          supplier_id: formData.supplier_id,
          amount: paymentAmount,
          tax_amount: 0, // Los pagos a proveedores ya incluyen IVA
          payment_date: formData.payment_date,
          payment_method: formData.payment_method,
          status: "paid",
          notes: `Generado automáticamente desde pago ${paymentNumberData}\n${formData.notes || ""}`.trim(),
          created_by: user.user.id,
        })

        if (expenseError) {
          console.error("[v0] Error creating expense:", expenseError)
          // No lanzar error, solo notificar
          toast({
            title: "Advertencia",
            description: "El pago se registró pero no se pudo crear el gasto automático",
            variant: "default",
          })
        } else {
          console.log("[v0] Expense created automatically:", expenseNumber)
        }
      }

      toast({
        title: "Pago registrado",
        description: createExpense
          ? "El pago y el gasto han sido registrados exitosamente"
          : "El pago ha sido registrado exitosamente",
      })

      router.push("/dashboard/supplier-payments")
      router.refresh()
    } catch (error) {
      console.error("[v0] Error saving payment:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "No se pudo registrar el pago",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <Card>
        <CardHeader>
          <CardTitle>Información del Pago</CardTitle>
          <CardDescription>Completa los datos del pago a proveedor</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="supplier_id">Proveedor *</Label>
              <Select
                value={formData.supplier_id}
                onValueChange={(value) => {
                  setFormData({ ...formData, supplier_id: value, purchase_order_id: "" })
                }}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar proveedor" />
                </SelectTrigger>
                <SelectContent>
                  {suppliers.map((supplier) => (
                    <SelectItem key={supplier.id} value={supplier.id}>
                      {supplier.company_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="purchase_order_id">Orden de Compra (Opcional)</Label>
              <Select
                value={formData.purchase_order_id}
                onValueChange={(value) => setFormData({ ...formData, purchase_order_id: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar orden" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Sin orden asociada</SelectItem>
                  {purchaseOrders
                    .filter((po) => !formData.supplier_id || po.suppliers.company_name)
                    .map((order) => {
                      const pending = Number(order.total_amount) - Number(order.paid_amount || 0)
                      return (
                        <SelectItem key={order.id} value={order.id}>
                          {order.order_number} - Pendiente: ${pending.toLocaleString("es-CO")}
                        </SelectItem>
                      )
                    })}
                </SelectContent>
              </Select>
              {pendingAmount > 0 && (
                <p className="text-sm text-muted-foreground">
                  Saldo pendiente: ${pendingAmount.toLocaleString("es-CO")}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="payment_date">Fecha de Pago *</Label>
              <Input
                id="payment_date"
                type="date"
                value={formData.payment_date}
                onChange={(e) => setFormData({ ...formData, payment_date: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount">Monto *</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                placeholder="0.00"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                required
              />
              {pendingAmount > 0 && Number.parseFloat(formData.amount) > pendingAmount && (
                <p className="text-sm text-yellow-600">El monto supera el saldo pendiente</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="payment_method">Método de Pago *</Label>
              <Select
                value={formData.payment_method}
                onValueChange={(value) => setFormData({ ...formData, payment_method: value })}
                required
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">Efectivo</SelectItem>
                  <SelectItem value="bank_transfer">Transferencia Bancaria</SelectItem>
                  <SelectItem value="check">Cheque</SelectItem>
                  <SelectItem value="credit_card">Tarjeta de Crédito</SelectItem>
                  <SelectItem value="direct_deposit">Depósito Directo</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="reference">Referencia</Label>
              <Input
                id="reference"
                placeholder="Número de transacción, cheque, etc."
                value={formData.reference}
                onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
              />
            </div>
          </div>

          <div className="rounded-lg border bg-muted/50 p-4 space-y-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="createExpense"
                checked={createExpense}
                onCheckedChange={(checked) => setCreateExpense(checked as boolean)}
              />
              <Label
                htmlFor="createExpense"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                Crear gasto automáticamente en el módulo de finanzas
              </Label>
            </div>
            {createExpense && (
              <div className="space-y-2 pl-6">
                <Label htmlFor="expense_category">Categoría del Gasto</Label>
                <Select
                  value={formData.expense_category}
                  onValueChange={(value) => setFormData({ ...formData, expense_category: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="office_supplies">Suministros de oficina</SelectItem>
                    <SelectItem value="utilities">Servicios públicos</SelectItem>
                    <SelectItem value="rent">Alquiler</SelectItem>
                    <SelectItem value="salaries">Salarios</SelectItem>
                    <SelectItem value="marketing">Marketing</SelectItem>
                    <SelectItem value="travel">Viajes</SelectItem>
                    <SelectItem value="equipment">Equipo</SelectItem>
                    <SelectItem value="maintenance">Mantenimiento</SelectItem>
                    <SelectItem value="insurance">Seguros</SelectItem>
                    <SelectItem value="taxes">Impuestos</SelectItem>
                    <SelectItem value="other">Otros</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  El gasto se creará automáticamente con los datos del pago
                </p>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notas</Label>
            <Textarea
              id="notes"
              placeholder="Notas adicionales sobre el pago..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-4">
            <Button type="button" variant="outline" onClick={() => router.back()}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Guardando..." : "Registrar Pago"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  )
}
