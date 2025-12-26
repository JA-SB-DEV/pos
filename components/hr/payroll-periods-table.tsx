"use client"

import { useState, useEffect } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Calculator, Edit, Trash2, Eye, CheckCircle } from 'lucide-react'
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"
import { useCurrencyFormat } from "@/hooks/use-currency-format"
import { useRouter } from 'next/navigation'

interface PayrollPeriodsTableProps {
  onEdit: (period: any) => void
}

export function PayrollPeriodsTable({ onEdit }: PayrollPeriodsTableProps) {
  const [periods, setPeriods] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()
  const { formatAmount } = useCurrencyFormat()
  const router = useRouter()

  useEffect(() => {
    loadPeriods()
  }, [])

  const loadPeriods = async () => {
    try {
      const { data, error } = await supabase
        .from("payroll_periods")
        .select("*")
        .order("start_date", { ascending: false })

      if (error) throw error
      setPeriods(data || [])
    } catch (error: any) {
      console.error("Error loading periods:", error)
      toast.error("Error al cargar períodos")
    } finally {
      setLoading(false)
    }
  }

  const handleCalculate = (periodId: string) => {
    router.push(`/dashboard/hr/payroll/calculate/${periodId}`)
  }

  const handleDelete = async (id: string) => {
    if (!confirm("¿Estás seguro de eliminar este período?")) return

    try {
      const { error} = await supabase.from("payroll_periods").delete().eq("id", id)

      if (error) throw error
      toast.success("Período eliminado correctamente")
      loadPeriods()
    } catch (error: any) {
      console.error("Error deleting period:", error)
      toast.error("Error al eliminar período")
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
            <TableHead>Período</TableHead>
            <TableHead>Tipo</TableHead>
            <TableHead>Fecha Inicio</TableHead>
            <TableHead>Fecha Fin</TableHead>
            <TableHead>Fecha Pago</TableHead>
            <TableHead>Empleados</TableHead>
            <TableHead>Total Neto</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead className="text-right">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {periods.length === 0 ? (
            <TableRow>
              <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                No hay períodos registrados
              </TableCell>
            </TableRow>
          ) : (
            periods.map((period) => (
              <TableRow key={period.id}>
                <TableCell className="font-medium">{period.period_name}</TableCell>
                <TableCell>
                  <Badge variant="outline">
                    {period.period_type === 'biweekly' ? 'Quincenal' : 'Mensual'}
                  </Badge>
                </TableCell>
                <TableCell>{new Date(period.start_date).toLocaleDateString('es-CO')}</TableCell>
                <TableCell>{new Date(period.end_date).toLocaleDateString('es-CO')}</TableCell>
                <TableCell>{new Date(period.payment_date).toLocaleDateString('es-CO')}</TableCell>
                <TableCell>{period.total_employees || 0}</TableCell>
                <TableCell>{formatAmount(period.total_net || 0)}</TableCell>
                <TableCell>
                  <Badge variant={
                    period.status === 'paid' ? 'default' :
                    period.status === 'approved' ? 'secondary' :
                    period.status === 'closed' ? 'outline' :
                    'outline'
                  }>
                    {period.status === 'draft' && 'Borrador'}
                    {period.status === 'calculating' && 'Calculando'}
                    {period.status === 'approved' && 'Aprobado'}
                    {period.status === 'paid' && 'Pagado'}
                    {period.status === 'closed' && 'Cerrado'}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    {period.status === 'draft' && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleCalculate(period.id)}
                        title="Calcular Nómina"
                      >
                        <Calculator className="h-4 w-4" />
                      </Button>
                    )}
                    <Button variant="ghost" size="icon" onClick={() => onEdit(period)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(period.id)}
                      disabled={period.status !== 'draft'}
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
