"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"

interface LoanDialogProps {
  open: boolean
  onClose: () => void
  loan?: any
}

export function LoanDialog({ open, onClose, loan }: LoanDialogProps) {
  const [formData, setFormData] = useState({
    employee_id: "",
    loan_type: "company_loan",
    total_amount: "",
    total_installments: "",
    installment_amount: "",
    interest_rate: "0",
    start_date: new Date().toISOString().split("T")[0],
    deduction_frequency: "biweekly",
    description: "",
    notes: "",
  })
  const [loading, setLoading] = useState(false)
  const [employees, setEmployees] = useState<any[]>([])
  const supabase = createClient()

  useEffect(() => {
    if (open) {
      loadEmployees()
      
      if (loan) {
        setFormData({
          employee_id: loan.employee_id || "",
          loan_type: loan.loan_type,
          total_amount: loan.total_amount?.toString() || "",
          total_installments: loan.total_installments?.toString() || "",
          installment_amount: loan.installment_amount?.toString() || "",
          interest_rate: loan.interest_rate?.toString() || "0",
          start_date: loan.start_date || new Date().toISOString().split("T")[0],
          deduction_frequency: loan.deduction_frequency || "biweekly",
          description: loan.description || "",
          notes: loan.notes || "",
        })
      } else {
        setFormData({
          employee_id: "",
          loan_type: "company_loan",
          total_amount: "",
          total_installments: "",
          installment_amount: "",
          interest_rate: "0",
          start_date: new Date().toISOString().split("T")[0],
          deduction_frequency: "biweekly",
          description: "",
          notes: "",
        })
      }
    }
  }, [open, loan])

  const loadEmployees = async () => {
    const { data, error } = await supabase
      .from("employees")
      .select("id, first_name, last_name, employee_code")
      .eq("status", "active")
      .order("first_name")

    if (!error && data) {
      setEmployees(data)
    }
  }

  const calculateInstallment = () => {
    const totalAmount = parseFloat(formData.total_amount || "0")
    const totalInstallments = parseInt(formData.total_installments || "0")
    const interestRate = parseFloat(formData.interest_rate || "0")

    if (totalAmount && totalInstallments) {
      let installment = totalAmount / totalInstallments

      // Add interest if applicable
      if (interestRate > 0) {
        const monthlyRate = interestRate / 100 / 12
        installment = (totalAmount * monthlyRate * Math.pow(1 + monthlyRate, totalInstallments)) /
                      (Math.pow(1 + monthlyRate, totalInstallments) - 1)
      }

      setFormData(prev => ({
        ...prev,
        installment_amount: installment.toFixed(2)
      }))

      toast.success("Cuota calculada")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error("No autenticado")

      // Generate loan number
      const { count } = await supabase
        .from("employee_loans")
        .select("*", { count: "exact", head: true })

      const loanNumber = `LOAN-${((count || 0) + 1).toString().padStart(5, "0")}`

      const totalAmount = parseFloat(formData.total_amount)
      const installmentAmount = parseFloat(formData.installment_amount)
      const totalInstallments = parseInt(formData.total_installments)

      const loanData = {
        employee_id: formData.employee_id,
        loan_number: loan ? loan.loan_number : loanNumber,
        loan_type: formData.loan_type,
        total_amount: totalAmount,
        installment_amount: installmentAmount,
        total_installments: totalInstallments,
        paid_installments: loan ? loan.paid_installments : 0,
        remaining_amount: loan ? loan.remaining_amount : totalAmount,
        interest_rate: parseFloat(formData.interest_rate),
        start_date: formData.start_date,
        deduction_frequency: formData.deduction_frequency,
        status: "active",
        description: formData.description,
        notes: formData.notes,
        created_by: user.id,
      }

      if (loan) {
        const { created_by, ...updateData } = loanData
        const { error } = await supabase
          .from("employee_loans")
          .update(updateData)
          .eq("id", loan.id)

        if (error) throw error
        toast.success("Préstamo actualizado")
      } else {
        // Insert loan
        const { data: newLoan, error: loanError } = await supabase
          .from("employee_loans")
          .insert([loanData])
          .select()
          .single()

        if (loanError) throw loanError

        // Generate installments
        const installments = []
        const startDate = new Date(formData.start_date)
        
        for (let i = 1; i <= totalInstallments; i++) {
          const dueDate = new Date(startDate)
          
          if (formData.deduction_frequency === 'biweekly') {
            dueDate.setDate(dueDate.getDate() + (i * 15))
          } else {
            dueDate.setMonth(dueDate.getMonth() + i)
          }

          const capitalAmount = installmentAmount / (1 + (parseFloat(formData.interest_rate) / 100 / 12))
          const interestAmount = installmentAmount - capitalAmount

          installments.push({
            loan_id: newLoan.id,
            installment_number: i,
            due_date: dueDate.toISOString().split('T')[0],
            amount: installmentAmount,
            interest_amount: interestAmount,
            capital_amount: capitalAmount,
            status: 'pending',
          })
        }

        const { error: installmentsError } = await supabase
          .from("loan_installments")
          .insert(installments)

        if (installmentsError) throw installmentsError

        toast.success("Préstamo registrado con cuotas generadas")
      }

      onClose()
    } catch (error: any) {
      console.error("Error saving loan:", error)
      toast.error(`Error: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{loan ? "Editar" : "Nuevo"} Préstamo</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="employee_id">Empleado *</Label>
              <Select
                value={formData.employee_id}
                onValueChange={(value) => setFormData({ ...formData, employee_id: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona empleado" />
                </SelectTrigger>
                <SelectContent>
                  {employees.map((emp) => (
                    <SelectItem key={emp.id} value={emp.id}>
                      {emp.first_name} {emp.last_name} ({emp.employee_code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="loan_type">Tipo de Préstamo *</Label>
              <Select
                value={formData.loan_type}
                onValueChange={(value) => setFormData({ ...formData, loan_type: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="company_loan">Préstamo Empresa</SelectItem>
                  <SelectItem value="payroll_deduction">Libranza</SelectItem>
                  <SelectItem value="garnishment">Embargo</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="total_amount">Monto Total *</Label>
              <Input
                id="total_amount"
                type="number"
                step="0.01"
                value={formData.total_amount}
                onChange={(e) => setFormData({ ...formData, total_amount: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="total_installments">Número de Cuotas *</Label>
              <Input
                id="total_installments"
                type="number"
                value={formData.total_installments}
                onChange={(e) => setFormData({ ...formData, total_installments: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="interest_rate">Tasa de Interés (% anual)</Label>
              <Input
                id="interest_rate"
                type="number"
                step="0.01"
                value={formData.interest_rate}
                onChange={(e) => setFormData({ ...formData, interest_rate: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2 col-span-2">
              <Label htmlFor="installment_amount">Valor de Cuota *</Label>
              <div className="flex gap-2">
                <Input
                  id="installment_amount"
                  type="number"
                  step="0.01"
                  value={formData.installment_amount}
                  onChange={(e) => setFormData({ ...formData, installment_amount: e.target.value })}
                  required
                />
                <Button type="button" variant="outline" onClick={calculateInstallment}>
                  Calcular
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="deduction_frequency">Frecuencia *</Label>
              <Select
                value={formData.deduction_frequency}
                onValueChange={(value) => setFormData({ ...formData, deduction_frequency: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="biweekly">Quincenal</SelectItem>
                  <SelectItem value="monthly">Mensual</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="start_date">Fecha de Inicio *</Label>
            <Input
              id="start_date"
              type="date"
              value={formData.start_date}
              onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descripción</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={2}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Guardando..." : "Guardar"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
