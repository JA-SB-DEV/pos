"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"

interface ExpenseDialogProps {
  open: boolean
  onClose: () => void
  expense?: any
}

const EXPENSE_CATEGORIES = [
  { value: "office_supplies", label: "Suministros de oficina" },
  { value: "utilities", label: "Servicios públicos" },
  { value: "rent", label: "Alquiler" },
  { value: "salaries", label: "Salarios" },
  { value: "marketing", label: "Marketing" },
  { value: "travel", label: "Viajes" },
  { value: "equipment", label: "Equipo" },
  { value: "maintenance", label: "Mantenimiento" },
  { value: "insurance", label: "Seguros" },
  { value: "taxes", label: "Impuestos" },
  { value: "other", label: "Otros" },
]

const PAYMENT_METHODS = [
  { value: "cash", label: "Efectivo" },
  { value: "bank_transfer", label: "Transferencia bancaria" },
  { value: "credit_card", label: "Tarjeta de crédito" },
  { value: "debit_card", label: "Tarjeta de débito" },
  { value: "check", label: "Cheque" },
]

export function ExpenseDialog({ open, onClose, expense }: ExpenseDialogProps) {
  const [formData, setFormData] = useState({
    expense_number: "",
    description: "",
    category: "",
    supplier_id: "",
    amount: "",
    tax_amount: "",
    payment_date: new Date().toISOString().split("T")[0],
    payment_method: "cash",
    status: "paid",
    notes: "",
  })
  const [suppliers, setSuppliers] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    if (open) {
      loadSuppliers()
      if (expense) {
        setFormData({
          expense_number: expense.expense_number || "",
          description: expense.description || "",
          category: expense.category || "",
          supplier_id: expense.supplier_id || "",
          amount: expense.amount?.toString() || "",
          tax_amount: expense.tax_amount?.toString() || "",
          payment_date: expense.payment_date || new Date().toISOString().split("T")[0],
          payment_method: expense.payment_method || "cash",
          status: expense.status || "paid",
          notes: expense.notes || "",
        })
      } else {
        generateExpenseNumber()
      }
    }
  }, [open, expense])

  const loadSuppliers = async () => {
    const { data } = await supabase
      .from("suppliers")
      .select("id, company_name")
      .eq("status", "active")
      .order("company_name")
    setSuppliers(data || [])
  }

  const generateExpenseNumber = async () => {
    const { count } = await supabase.from("expenses").select("*", { count: "exact", head: true })

    const nextNumber = (count || 0) + 1
    const year = new Date().getFullYear()
    setFormData((prev) => ({
      ...prev,
      expense_number: `EXP-${year}-${nextNumber.toString().padStart(5, "0")}`,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error("No autenticado")

      const expenseData = {
        expense_number: formData.expense_number,
        description: formData.description,
        category: formData.category,
        supplier_id: formData.supplier_id === "no_supplier" || !formData.supplier_id ? null : formData.supplier_id,
        amount: Number.parseFloat(formData.amount),
        tax_amount: Number.parseFloat(formData.tax_amount || "0"),
        payment_date: formData.payment_date,
        payment_method: formData.payment_method,
        status: formData.status,
        notes: formData.notes,
        created_by: user.id,
      }

      console.log("[v0] Saving expense:", expenseData)

      if (expense) {
        const { error } = await supabase.from("expenses").update(expenseData).eq("id", expense.id)

        if (error) throw error
        toast.success("Gasto actualizado correctamente")
      } else {
        const { error } = await supabase.from("expenses").insert([expenseData])

        if (error) throw error
        toast.success("Gasto registrado correctamente")
      }

      onClose()
    } catch (error: any) {
      console.error("[v0] Error saving expense:", error)
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{expense ? "Editar" : "Nuevo"} Gasto</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="expense_number">Número de Gasto</Label>
              <Input
                id="expense_number"
                value={formData.expense_number}
                onChange={(e) => setFormData({ ...formData, expense_number: e.target.value })}
                required
              />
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
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descripción *</Label>
            <Input
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category">Categoría *</Label>
              <Select
                value={formData.category}
                onValueChange={(value) => setFormData({ ...formData, category: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar categoría" />
                </SelectTrigger>
                <SelectContent>
                  {EXPENSE_CATEGORIES.map((cat) => (
                    <SelectItem key={cat.value} value={cat.value}>
                      {cat.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="supplier_id">Proveedor (Opcional)</Label>
              <Select
                value={formData.supplier_id}
                onValueChange={(value) => setFormData({ ...formData, supplier_id: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar proveedor" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="no_supplier">Sin proveedor</SelectItem>
                  {suppliers.map((supplier) => (
                    <SelectItem key={supplier.id} value={supplier.id}>
                      {supplier.company_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="amount">Monto *</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tax_amount">IVA</Label>
              <Input
                id="tax_amount"
                type="number"
                step="0.01"
                value={formData.tax_amount}
                onChange={(e) => setFormData({ ...formData, tax_amount: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="payment_method">Método de Pago *</Label>
              <Select
                value={formData.payment_method}
                onValueChange={(value) => setFormData({ ...formData, payment_method: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PAYMENT_METHODS.map((method) => (
                    <SelectItem key={method.value} value={method.value}>
                      {method.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Estado</Label>
              <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pendiente</SelectItem>
                  <SelectItem value="paid">Pagado</SelectItem>
                  <SelectItem value="cancelled">Cancelado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notas</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={3}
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
