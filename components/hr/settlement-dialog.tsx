"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { createBrowserClient } from "@supabase/ssr"
import { toast } from "@/hooks/use-toast"
import { Loader2 } from 'lucide-react'

interface SettlementDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  employees: any[]
  onSuccess: () => void
}

export function SettlementDialog({ open, onOpenChange, employees, onSuccess }: SettlementDialogProps) {
  const [loading, setLoading] = useState(false)
  const [selectedEmployee, setSelectedEmployee] = useState<string>("")
  const [terminationReason, setTerminationReason] = useState<string>("")
  const [settlementDate, setSettlementDate] = useState<string>("")
  const [notes, setNotes] = useState("")
  
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!selectedEmployee || !terminationReason || !settlementDate) {
      toast({
        title: "Error",
        description: "Por favor completa todos los campos requeridos",
        variant: "destructive",
      })
      return
    }

    setLoading(true)
    
    try {
      // Get employee data for calculations
      const employee = employees.find(emp => emp.id === selectedEmployee)
      if (!employee) throw new Error("Empleado no encontrado")

      // Calculate settlement amounts (simplified version)
      const baseSalary = employee.base_salary
      const workedDays = 15 // Example, should calculate based on hire date and settlement date
      const cesantiasAccrued = (baseSalary / 30) * workedDays
      const interesesCesantias = cesantiasAccrued * 0.12 * (workedDays / 360)
      const primaAccrued = (baseSalary / 30) * workedDays
      const vacacionesAccrued = (baseSalary / 30) * workedDays * 0.5
      
      // Calculate indemnity based on termination reason
      let indemnityAmount = 0
      if (terminationReason === "despido_sin_justa_causa") {
        // 30 days per year worked (simplified)
        indemnityAmount = baseSalary
      }

      const totalSettlement = cesantiasAccrued + interesesCesantias + primaAccrued + vacacionesAccrued + indemnityAmount

      const { error } = await supabase.from("settlements").insert({
        employee_id: selectedEmployee,
        settlement_date: settlementDate,
        termination_reason: terminationReason,
        worked_days: workedDays,
        cesantias_accrued: cesantiasAccrued,
        intereses_cesantias: interesesCesantias,
        prima_accrued: primaAccrued,
        vacaciones_accrued: vacacionesAccrued,
        indemnity_amount: indemnityAmount,
        total_settlement: totalSettlement,
        notes,
      })

      if (error) throw error

      // Update employee status to inactive
      await supabase
        .from("employees")
        .update({ status: "inactive" })
        .eq("id", selectedEmployee)

      toast({
        title: "Liquidación Creada",
        description: "La liquidación se ha registrado exitosamente",
      })

      onSuccess()
      onOpenChange(false)
      resetForm()
    } catch (error: any) {
      console.error("Error creating settlement:", error)
      toast({
        title: "Error",
        description: error.message || "No se pudo crear la liquidación",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setSelectedEmployee("")
    setTerminationReason("")
    setSettlementDate("")
    setNotes("")
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Nueva Liquidación Final</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="employee">Empleado *</Label>
              <Select value={selectedEmployee} onValueChange={setSelectedEmployee}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar empleado" />
                </SelectTrigger>
                <SelectContent>
                  {employees.map((employee) => (
                    <SelectItem key={employee.id} value={employee.id}>
                      {employee.first_name} {employee.last_name} - {employee.id_number}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="settlementDate">Fecha de Liquidación *</Label>
              <Input
                id="settlementDate"
                type="date"
                value={settlementDate}
                onChange={(e) => setSettlementDate(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="terminationReason">Motivo de Retiro *</Label>
            <Select value={terminationReason} onValueChange={setTerminationReason}>
              <SelectTrigger>
                <SelectValue placeholder="Seleccionar motivo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="renuncia">Renuncia Voluntaria</SelectItem>
                <SelectItem value="despido_justa_causa">Despido con Justa Causa</SelectItem>
                <SelectItem value="despido_sin_justa_causa">Despido sin Justa Causa</SelectItem>
                <SelectItem value="mutuo_acuerdo">Mutuo Acuerdo</SelectItem>
                <SelectItem value="terminacion_contrato">Terminación de Contrato</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Observaciones</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Notas adicionales sobre la liquidación..."
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Crear Liquidación
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
