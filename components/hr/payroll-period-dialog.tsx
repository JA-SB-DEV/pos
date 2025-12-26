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

interface PayrollPeriodDialogProps {
  open: boolean
  onClose: () => void
  period?: any
}

export function PayrollPeriodDialog({ open, onClose, period }: PayrollPeriodDialogProps) {
  const [formData, setFormData] = useState({
    period_name: "",
    period_type: "biweekly",
    start_date: "",
    end_date: "",
    payment_date: "",
    notes: "",
  })
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    if (open) {
      if (period) {
        setFormData({
          period_name: period.period_name || "",
          period_type: period.period_type || "biweekly",
          start_date: period.start_date || "",
          end_date: period.end_date || "",
          payment_date: period.payment_date || "",
          notes: period.notes || "",
        })
      } else {
        const today = new Date()
        const currentMonth = today.toLocaleString('es-CO', { month: 'long', year: 'numeric' })
        
        setFormData({
          period_name: `Quincenal - ${currentMonth}`,
          period_type: "biweekly",
          start_date: "",
          end_date: "",
          payment_date: "",
          notes: "",
        })
      }
    }
  }, [open, period])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error("No autenticado")

      const periodData = {
        ...formData,
        status: 'draft',
        created_by: user.id,
      }

      if (period) {
        const { created_by, ...updateData } = periodData
        const { error } = await supabase
          .from("payroll_periods")
          .update(updateData)
          .eq("id", period.id)

        if (error) throw error
        toast.success("Período actualizado")
      } else {
        const { error } = await supabase
          .from("payroll_periods")
          .insert([periodData])

        if (error) throw error
        toast.success("Período creado")
      }

      onClose()
    } catch (error: any) {
      console.error("Error saving period:", error)
      toast.error(`Error: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{period ? "Editar" : "Nuevo"} Período de Nómina</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="period_name">Nombre del Período *</Label>
            <Input
              id="period_name"
              value={formData.period_name}
              onChange={(e) => setFormData({ ...formData, period_name: e.target.value })}
              placeholder="Ej: Quincenal 1 - Enero 2024"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="period_type">Tipo de Período *</Label>
            <Select
              value={formData.period_type}
              onValueChange={(value) => setFormData({ ...formData, period_type: value })}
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

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="start_date">Fecha Inicio *</Label>
              <Input
                id="start_date"
                type="date"
                value={formData.start_date}
                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="end_date">Fecha Fin *</Label>
              <Input
                id="end_date"
                type="date"
                value={formData.end_date}
                onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                required
              />
            </div>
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
            <Label htmlFor="notes">Notas</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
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
