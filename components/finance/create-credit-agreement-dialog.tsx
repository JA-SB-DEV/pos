"use client"

import { useState, useEffect } from "react"
import { createBrowserClient } from "@/lib/supabase/client"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"
import { Plus } from 'lucide-react'
import { useCurrencyFormat } from "@/hooks/use-currency-format"

interface Customer {
  id: string
  company_name: string
  contact_name: string
  customer_code: string
  credit_limit: number
}

export function CreateCreditAgreementDialog() {
  const supabase = createBrowserClient()
  const { formatCOP } = useCurrencyFormat()
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [customers, setCustomers] = useState<Customer[]>([])
  
  const [formData, setFormData] = useState({
    customer_id: "",
    total_amount: "",
    interest_rate: "0",
    number_of_installments: "12",
    installment_frequency: "monthly",
    first_payment_date: "",
    notes: ""
  })

  useEffect(() => {
    if (open) {
      loadCustomers()
    }
  }, [open])

  async function loadCustomers() {
    const { data, error } = await supabase
      .from("customers")
      .select("id, company_name, contact_name, customer_code, credit_limit")
      .eq("status", "active")
      .order("company_name")

    if (!error && data) {
      setCustomers(data)
    }
  }

  const calculateInstallmentAmount = () => {
    const principal = parseFloat(formData.total_amount) || 0
    const rate = parseFloat(formData.interest_rate) || 0
    const n = parseInt(formData.number_of_installments) || 1
    
    if (principal === 0) return 0
    
    if (rate === 0) {
      return principal / n
    }
    
    // Calcular cuota fija con interés compuesto
    const monthlyRate = rate / 100 / 12
    const installment = principal * (monthlyRate * Math.pow(1 + monthlyRate, n)) / (Math.pow(1 + monthlyRate, n) - 1)
    
    return installment
  }

  const totalWithInterest = () => {
    return calculateInstallmentAmount() * parseInt(formData.number_of_installments || "1")
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    try {
      const totalAmount = parseFloat(formData.total_amount)
      const numberOfInstallments = parseInt(formData.number_of_installments)
      const interestRate = parseFloat(formData.interest_rate)
      
      const totalInterest = (totalAmount * interestRate / 100)
      const totalWithInterestValue = totalAmount + totalInterest
      const installmentAmount = totalWithInterestValue / numberOfInstallments
    
      // Generar número de acuerdo
      const agreementNumber = `CRE-${Date.now()}`
    
      const firstPaymentDate = new Date(formData.first_payment_date)
      const lastPaymentDate = new Date(firstPaymentDate)
      
      if (formData.installment_frequency === "monthly") {
        lastPaymentDate.setMonth(lastPaymentDate.getMonth() + numberOfInstallments - 1)
      } else {
        lastPaymentDate.setDate(lastPaymentDate.getDate() + (numberOfInstallments - 1) * 15)
      }
      
      // Crear el acuerdo de crédito
      const { data: agreement, error: agreementError } = await supabase
        .from("credit_agreements")
        .insert({
          agreement_number: agreementNumber,
          customer_id: formData.customer_id,
          total_amount: totalAmount,
          interest_rate: interestRate,
          installment_frequency: formData.installment_frequency,
          number_of_installments: numberOfInstallments,
          installment_amount: installmentAmount,
          first_payment_date: formData.first_payment_date,
          last_payment_date: lastPaymentDate.toISOString().split('T')[0],
          agreement_date: new Date().toISOString().split('T')[0],
          status: "active",
          paid_installments: 0,
          remaining_amount: totalWithInterestValue,
          notes: formData.notes
        })
        .select()
        .single()

      if (agreementError) throw agreementError

      const capitalPerInstallment = totalAmount / numberOfInstallments
      const interestPerInstallment = totalInterest / numberOfInstallments
    
      for (let i = 1; i <= numberOfInstallments; i++) {
        const dueDate = new Date(firstPaymentDate)
        if (formData.installment_frequency === "monthly") {
          dueDate.setMonth(dueDate.getMonth() + (i - 1))
        } else {
          dueDate.setDate(dueDate.getDate() + (i - 1) * 15)
        }

        const { error: installmentError } = await supabase
          .from("credit_installments")
          .insert({
            agreement_id: agreement.id,
            installment_number: i,
            due_date: dueDate.toISOString().split('T')[0],
            total_amount: installmentAmount,
            capital_amount: capitalPerInstallment,
            interest_amount: interestPerInstallment,
            paid_amount: 0,
            remaining_amount: totalAmount - (capitalPerInstallment * (i - 1)),
            status: "pending",
            days_overdue: 0
          })

        if (installmentError) {
          console.error(`[v0] Error creating installment ${i}:`, installmentError)
          throw new Error(`Error en cuota ${i}: ${installmentError.message}`)
        }
      }

      toast.success("Acuerdo de crédito creado exitosamente")
      setOpen(false)
      setFormData({
        customer_id: "",
        total_amount: "",
        interest_rate: "0",
        number_of_installments: "12",
        installment_frequency: "monthly",
        first_payment_date: "",
        notes: ""
      })
      window.location.reload()
    } catch (error: any) {
      console.error("[v0] Error creating credit agreement:", error)
      toast.error("Error al crear acuerdo de crédito: " + error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Nuevo Crédito
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Crear Acuerdo de Crédito</DialogTitle>
          <DialogDescription>
            Configura un nuevo acuerdo de crédito para un cliente
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="customer">Cliente *</Label>
              <Select
                value={formData.customer_id}
                onValueChange={(value) => setFormData({ ...formData, customer_id: value })}
                required
              >
                <SelectTrigger id="customer">
                  <SelectValue placeholder="Seleccionar cliente" />
                </SelectTrigger>
                <SelectContent>
                  {customers.map((customer) => (
                    <SelectItem key={customer.id} value={customer.id}>
                      {customer.company_name || customer.contact_name} - Cupo: {formatCOP(customer.credit_limit)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount">Monto del Crédito (COP) *</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                value={formData.total_amount}
                onChange={(e) => setFormData({ ...formData, total_amount: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="interest">Tasa de Interés Anual (%)</Label>
              <Input
                id="interest"
                type="number"
                step="0.01"
                value={formData.interest_rate}
                onChange={(e) => setFormData({ ...formData, interest_rate: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="installments">Número de Cuotas *</Label>
              <Select
                value={formData.number_of_installments}
                onValueChange={(value) => setFormData({ ...formData, number_of_installments: value })}
                required
              >
                <SelectTrigger id="installments">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="3">3 cuotas</SelectItem>
                  <SelectItem value="6">6 cuotas</SelectItem>
                  <SelectItem value="12">12 cuotas</SelectItem>
                  <SelectItem value="18">18 cuotas</SelectItem>
                  <SelectItem value="24">24 cuotas</SelectItem>
                  <SelectItem value="36">36 cuotas</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="frequency">Frecuencia de Pago *</Label>
              <Select
                value={formData.installment_frequency}
                onValueChange={(value) => setFormData({ ...formData, installment_frequency: value })}
                required
              >
                <SelectTrigger id="frequency">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="monthly">Mensual</SelectItem>
                  <SelectItem value="biweekly">Quincenal</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="first_payment">Fecha Primer Pago *</Label>
              <Input
                id="first_payment"
                type="date"
                value={formData.first_payment_date}
                onChange={(e) => setFormData({ ...formData, first_payment_date: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notas</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Observaciones adicionales..."
            />
          </div>

          {formData.total_amount && formData.number_of_installments && (
            <div className="bg-muted p-4 rounded-lg space-y-2">
              <div className="flex justify-between text-sm">
                <span>Cuota {formData.installment_frequency === "monthly" ? "Mensual" : "Quincenal"}:</span>
                <span className="font-semibold">{formatCOP(totalWithInterest() / parseInt(formData.number_of_installments || "1"))}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Total con Intereses:</span>
                <span className="font-semibold">{formatCOP(totalWithInterest())}</span>
              </div>
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Interés Total:</span>
                <span>{formatCOP(totalWithInterest() - parseFloat(formData.total_amount))}</span>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Creando..." : "Crear Acuerdo"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
