"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createBrowserClient } from "@/lib/supabase/client"
import { toast } from "sonner"
import { Loader2, Banknote } from 'lucide-react'

interface Invoice {
  id: string
  invoice_number: string
  invoice_date: string
  total_amount: number
  paid_amount: number
  customers: {
    company_name: string
    contact_name: string
  } | null
}

interface NewPaymentFormProps {
  invoices: Invoice[]
}

export function NewPaymentForm({ invoices }: NewPaymentFormProps) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null)
  const [cashReceived, setCashReceived] = useState("")
  const [formData, setFormData] = useState({
    invoiceId: "",
    paymentDate: new Date().toISOString().split("T")[0],
    amount: "",
    paymentMethod: "transfer",
    reference: "",
    notes: "",
  })

  const handleInvoiceChange = (invoiceId: string) => {
    const invoice = invoices.find((inv) => inv.id === invoiceId)
    setSelectedInvoice(invoice || null)
    setFormData((prev) => ({
      ...prev,
      invoiceId,
      amount: invoice ? (invoice.total_amount - (invoice.paid_amount || 0)).toString() : "",
    }))
    setCashReceived("")
  }

  const calculateChange = () => {
    if (formData.paymentMethod === "cash" && cashReceived && formData.amount) {
      const received = Number.parseFloat(cashReceived)
      const amount = Number.parseFloat(formData.amount)
      return received - amount
    }
    return 0
  }

  const change = calculateChange()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (formData.paymentMethod === "cash") {
      if (!cashReceived || Number.parseFloat(cashReceived) < Number.parseFloat(formData.amount)) {
        toast.error("El monto recibido debe ser mayor o igual al monto del pago")
        return
      }
    }

    setIsSubmitting(true)

    try {
      const supabase = createBrowserClient()

      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        toast.error("No estás autenticado")
        return
      }

      const { data: lastPayment } = await supabase
        .from("payments")
        .select("payment_number")
        .order("created_at", { ascending: false })
        .limit(1)
        .single()

      let paymentNumber = "PAY-000001"
      if (lastPayment?.payment_number) {
        const lastNum = Number.parseInt(lastPayment.payment_number.split("-")[1])
        paymentNumber = `PAY-${String(lastNum + 1).padStart(6, "0")}`
      }

      const paymentAmount = Number.parseFloat(formData.amount)

      let paymentNotes = formData.notes || null
      if (formData.paymentMethod === "cash" && cashReceived) {
        const changeAmount = Number.parseFloat(cashReceived) - paymentAmount
        const changeNote = `\nEfectivo recibido: $${Number.parseFloat(cashReceived).toLocaleString("es-CO", { minimumFractionDigits: 2 })}\nCambio devuelto: $${changeAmount.toLocaleString("es-CO", { minimumFractionDigits: 2 })}`
        paymentNotes = (formData.notes || "") + changeNote
      }

      const { data: payment, error: paymentError } = await supabase
        .from("payments")
        .insert({
          invoice_id: formData.invoiceId,
          payment_number: paymentNumber,
          payment_date: formData.paymentDate,
          amount: paymentAmount,
          payment_method: formData.paymentMethod,
          reference: formData.reference || `Pago ${paymentNumber}`,
          notes: paymentNotes,
          created_by: user.id,
        })
        .select()
        .single()

      if (paymentError) throw paymentError

      if (selectedInvoice) {
        const newPaidAmount = (selectedInvoice.paid_amount || 0) + paymentAmount
        const totalAmount = selectedInvoice.total_amount

        let newPaymentStatus = "pending"
        if (newPaidAmount >= totalAmount) {
          newPaymentStatus = "paid"
        } else if (newPaidAmount > 0) {
          newPaymentStatus = "partial"
        }

        const { error: updateError } = await supabase
          .from("sales_invoices")
          .update({
            paid_amount: newPaidAmount,
            payment_status: newPaymentStatus,
          })
          .eq("id", formData.invoiceId)

        if (updateError) throw updateError
      }

      toast.success("Pago registrado exitosamente")
      router.push("/dashboard/payments")
      router.refresh()
    } catch (error: any) {
      console.error("[v0] Error creating payment:", error)
      toast.error(`Error al registrar el pago: ${error.message}`)
    } finally {
      setIsSubmitting(false)
    }
  }

  const remainingAmount = selectedInvoice ? selectedInvoice.total_amount - (selectedInvoice.paid_amount || 0) : 0

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Información del Pago</CardTitle>
            <CardDescription>Selecciona la factura y registra el pago recibido</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="invoice">Factura *</Label>
                <Select value={formData.invoiceId} onValueChange={handleInvoiceChange} required>
                  <SelectTrigger id="invoice">
                    <SelectValue placeholder="Selecciona una factura" />
                  </SelectTrigger>
                  <SelectContent>
                    {invoices.map((invoice) => (
                      <SelectItem key={invoice.id} value={invoice.id}>
                        {invoice.invoice_number} - {invoice.customers?.company_name || invoice.customers?.contact_name}{" "}
                        - Pendiente: ${(invoice.total_amount - (invoice.paid_amount || 0)).toLocaleString("es-CO")}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="paymentDate">Fecha de Pago *</Label>
                <Input
                  id="paymentDate"
                  type="date"
                  value={formData.paymentDate}
                  onChange={(e) => setFormData({ ...formData, paymentDate: e.target.value })}
                  required
                />
              </div>
            </div>

            {selectedInvoice && (
              <Card className="bg-muted">
                <CardContent className="pt-6">
                  <div className="grid gap-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Cliente:</span>
                      <span className="font-medium">
                        {selectedInvoice.customers?.company_name || selectedInvoice.customers?.contact_name}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Factura:</span>
                      <span className="font-medium">
                        ${selectedInvoice.total_amount.toLocaleString("es-CO", { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Pagado:</span>
                      <span className="font-medium">
                        ${(selectedInvoice.paid_amount || 0).toLocaleString("es-CO", { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                    <div className="flex justify-between border-t pt-2">
                      <span className="text-muted-foreground font-semibold">Saldo Pendiente:</span>
                      <span className="font-bold text-lg">
                        ${remainingAmount.toLocaleString("es-CO", { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="amount">Monto del Pago (desde factura) *</Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={formData.amount}
                  readOnly
                  className="bg-muted cursor-not-allowed"
                  required
                />
                <p className="text-xs text-muted-foreground">
                  El monto se calcula automáticamente desde el saldo pendiente de la factura
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="paymentMethod">Método de Pago *</Label>
                <Select
                  value={formData.paymentMethod}
                  onValueChange={(value) => {
                    setFormData({ ...formData, paymentMethod: value })
                    if (value !== "cash") setCashReceived("")
                  }}
                  required
                >
                  <SelectTrigger id="paymentMethod">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">Efectivo</SelectItem>
                    <SelectItem value="transfer">Transferencia Bancaria</SelectItem>
                    <SelectItem value="check">Cheque</SelectItem>
                    <SelectItem value="card">Tarjeta</SelectItem>
                    <SelectItem value="credit">Crédito (Cupo del Cliente)</SelectItem>
                    <SelectItem value="other">Otro</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {formData.paymentMethod === "cash" && formData.amount && (
              <Card className="bg-primary/5 border-primary/20">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Banknote className="h-4 w-4" />
                    Cálculo de Cambio
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="cashReceived">Efectivo Recibido *</Label>
                    <Input
                      id="cashReceived"
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={cashReceived}
                      onChange={(e) => setCashReceived(e.target.value)}
                      required
                    />
                  </div>

                  {cashReceived && Number.parseFloat(cashReceived) >= Number.parseFloat(formData.amount) && (
                    <div className="rounded-lg bg-background border-2 border-primary p-4">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-muted-foreground">Cambio a Devolver:</span>
                        <span className="text-2xl font-bold text-primary">
                          ${change.toLocaleString("es-CO", { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                    </div>
                  )}

                  {cashReceived && Number.parseFloat(cashReceived) < Number.parseFloat(formData.amount) && (
                    <div className="rounded-lg bg-destructive/10 border border-destructive/20 p-3">
                      <p className="text-sm text-destructive font-medium">
                        El efectivo recibido es insuficiente. Faltan: $
                        {(Number.parseFloat(formData.amount) - Number.parseFloat(cashReceived)).toLocaleString(
                          "es-CO",
                          {
                            minimumFractionDigits: 2,
                          },
                        )}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            <div className="space-y-2">
              <Label htmlFor="reference">Referencia</Label>
              <Input
                id="reference"
                placeholder="Número de transacción, cheque, etc."
                value={formData.reference}
                onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
              />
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
          </CardContent>
        </Card>

        <div className="flex justify-end gap-4">
          <Button type="button" variant="outline" onClick={() => router.back()} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button
            type="submit"
            disabled={
              isSubmitting ||
              !formData.invoiceId ||
              !formData.amount ||
              (formData.paymentMethod === "cash" &&
                Number.parseFloat(cashReceived) < Number.parseFloat(formData.amount))
            }
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Registrando...
              </>
            ) : (
              "Registrar Pago"
            )}
          </Button>
        </div>
      </div>
    </form>
  )
}
