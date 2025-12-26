"use client"

import { useState, useEffect } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Edit, Trash2, Check, X } from 'lucide-react'
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"
import { useCurrencyFormat } from "@/hooks/use-currency-format"

interface NoveltiesTableProps {
  filter: string
  onEdit: (novelty: any) => void
}

const noveltyTypeLabels: Record<string, string> = {
  extra_hours_day: "Horas Extra Diurnas",
  extra_hours_night: "Horas Extra Nocturnas",
  extra_hours_sunday: "Horas Extra Dominicales",
  extra_hours_holiday: "Horas Extra Festivos",
  night_surcharge: "Recargo Nocturno",
  sunday_surcharge: "Recargo Dominical",
  holiday_surcharge: "Recargo Festivo",
  sick_leave: "Incapacidad Enfermedad",
  work_accident: "Incapacidad Accidente Laboral",
  maternity_leave: "Licencia Maternidad",
  paternity_leave: "Licencia Paternidad",
  paid_leave: "Licencia Remunerada",
  unpaid_leave: "Licencia No Remunerada",
  absence: "Ausencia/Inasistencia",
  commission: "Comisión",
  salary_bonus: "Bonificación Salarial",
  non_salary_bonus: "Bonificación No Salarial",
  salary_viatic: "Viático Salarial",
  non_salary_viatic: "Viático No Salarial",
  vacation: "Vacaciones",
}

export function NoveltiesTable({ filter, onEdit }: NoveltiesTableProps) {
  const [novelties, setNovelties] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()
  const { formatAmount } = useCurrencyFormat()

  useEffect(() => {
    loadNovelties()
  }, [filter])

  const loadNovelties = async () => {
    try {
      let query = supabase
        .from("payroll_novelties")
        .select(`
          *,
          employee:employees(first_name, last_name, employee_code)
        `)
        .order("created_at", { ascending: false })

      // Apply filter
      if (filter === "overtime") {
        query = query.in("novelty_type", [
          "extra_hours_day",
          "extra_hours_night",
          "extra_hours_sunday",
          "extra_hours_holiday"
        ])
      } else if (filter === "surcharges") {
        query = query.in("novelty_type", [
          "night_surcharge",
          "sunday_surcharge",
          "holiday_surcharge"
        ])
      } else if (filter === "leaves") {
        query = query.in("novelty_type", [
          "sick_leave",
          "work_accident",
          "maternity_leave",
          "paternity_leave",
          "paid_leave",
          "unpaid_leave",
          "absence"
        ])
      } else if (filter === "bonuses") {
        query = query.in("novelty_type", [
          "commission",
          "salary_bonus",
          "non_salary_bonus"
        ])
      } else if (filter === "other") {
        query = query.in("novelty_type", [
          "salary_viatic",
          "non_salary_viatic",
          "vacation"
        ])
      }

      const { data, error } = await query

      if (error) throw error
      setNovelties(data || [])
    } catch (error: any) {
      console.error("Error loading novelties:", error)
      toast.error("Error al cargar novedades")
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("¿Estás seguro de eliminar esta novedad?")) return

    try {
      const { error } = await supabase.from("payroll_novelties").delete().eq("id", id)

      if (error) throw error
      toast.success("Novedad eliminada correctamente")
      loadNovelties()
    } catch (error: any) {
      console.error("Error deleting novelty:", error)
      toast.error("Error al eliminar novedad")
    }
  }

  const handleApprove = async (id: string) => {
    try {
      const { error } = await supabase
        .from("payroll_novelties")
        .update({ status: "approved" })
        .eq("id", id)

      if (error) throw error
      toast.success("Novedad aprobada")
      loadNovelties()
    } catch (error: any) {
      console.error("Error approving novelty:", error)
      toast.error("Error al aprobar novedad")
    }
  }

  const handleReject = async (id: string) => {
    try {
      const { error } = await supabase
        .from("payroll_novelties")
        .update({ status: "rejected" })
        .eq("id", id)

      if (error) throw error
      toast.success("Novedad rechazada")
      loadNovelties()
    } catch (error: any) {
      console.error("Error rejecting novelty:", error)
      toast.error("Error al rechazar novedad")
    }
  }

  if (loading) {
    return <div className="text-center py-8">Cargando...</div>
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Empleado</TableHead>
            <TableHead>Tipo de Novedad</TableHead>
            <TableHead>Cantidad</TableHead>
            <TableHead>Valor Total</TableHead>
            <TableHead>Fecha Inicio</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead className="text-right">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {novelties.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                No hay novedades registradas
              </TableCell>
            </TableRow>
          ) : (
            novelties.map((novelty) => (
              <TableRow key={novelty.id}>
                <TableCell className="font-medium">
                  {novelty.employee?.first_name} {novelty.employee?.last_name}
                  <div className="text-xs text-muted-foreground">
                    {novelty.employee?.employee_code}
                  </div>
                </TableCell>
                <TableCell>{noveltyTypeLabels[novelty.novelty_type] || novelty.novelty_type}</TableCell>
                <TableCell>{novelty.quantity}</TableCell>
                <TableCell>{formatAmount(novelty.total_value)}</TableCell>
                <TableCell>{novelty.start_date ? new Date(novelty.start_date).toLocaleDateString('es-CO') : '-'}</TableCell>
                <TableCell>
                  <Badge variant={
                    novelty.status === "approved" ? "default" :
                    novelty.status === "rejected" ? "destructive" :
                    novelty.status === "processed" ? "secondary" :
                    "outline"
                  }>
                    {novelty.status === "pending" && "Pendiente"}
                    {novelty.status === "approved" && "Aprobado"}
                    {novelty.status === "rejected" && "Rechazado"}
                    {novelty.status === "processed" && "Procesado"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    {novelty.status === "pending" && (
                      <>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleApprove(novelty.id)}
                          title="Aprobar"
                        >
                          <Check className="h-4 w-4 text-green-600" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleReject(novelty.id)}
                          title="Rechazar"
                        >
                          <X className="h-4 w-4 text-red-600" />
                        </Button>
                      </>
                    )}
                    <Button variant="ghost" size="icon" onClick={() => onEdit(novelty)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(novelty.id)}
                      disabled={novelty.status === "processed"}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}
