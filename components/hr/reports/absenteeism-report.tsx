"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Download, AlertCircle } from 'lucide-react'
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

export function AbsenteeismReport() {
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [absences, setAbsences] = useState<any[]>([])
  const [summary, setSummary] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    const today = new Date()
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1)
    const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0)
    
    setStartDate(firstDay.toISOString().split('T')[0])
    setEndDate(lastDay.toISOString().split('T')[0])
  }, [])

  useEffect(() => {
    if (startDate && endDate) {
      loadReport()
    }
  }, [startDate, endDate])

  const loadReport = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from("payroll_novelties")
        .select(`
          *,
          employee:employees(first_name, last_name, employee_code, department)
        `)
        .gte("start_date", startDate)
        .lte("start_date", endDate)
        .in("novelty_type", [
          'sick_leave',
          'work_accident',
          'maternity_leave',
          'paternity_leave',
          'unpaid_leave',
          'absence'
        ])

      if (error) throw error

      const totalDays = data?.reduce((sum, n) => sum + (n.quantity || 0), 0) || 0
      const employeesAffected = new Set(data?.map(n => n.employee_id) || []).size

      setSummary({ totalDays, employeesAffected })
      setAbsences(data || [])

    } catch (error: any) {
      console.error("Error loading absenteeism report:", error)
      toast.error("Error al cargar reporte")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 items-end">
            <div className="flex-1 space-y-2">
              <Label>Fecha Inicio</Label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div className="flex-1 space-y-2">
              <Label>Fecha Fin</Label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
            <Button>
              <Download className="h-4 w-4 mr-2" />
              Exportar
            </Button>
          </div>
        </CardContent>
      </Card>

      {summary && (
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Días de Ausencia</CardTitle>
              <AlertCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary.totalDays}</div>
              <p className="text-xs text-muted-foreground">
                Incapacidades y licencias
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Empleados Afectados</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary.employeesAffected}</div>
              <p className="text-xs text-muted-foreground">
                Empleados con ausentismo
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Detalle de Ausentismo</CardTitle>
          <CardDescription>
            Incapacidades, licencias y ausencias del período
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">Cargando...</div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Empleado</TableHead>
                    <TableHead>Área</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Días</TableHead>
                    <TableHead>Fecha Inicio</TableHead>
                    <TableHead>Fecha Fin</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {absences.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        No hay registros de ausentismo en este período
                      </TableCell>
                    </TableRow>
                  ) : (
                    absences.map((absence) => (
                      <TableRow key={absence.id}>
                        <TableCell className="font-medium">
                          {absence.employee?.first_name} {absence.employee?.last_name}
                        </TableCell>
                        <TableCell>{absence.employee?.department || '-'}</TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {absence.novelty_type === 'sick_leave' && 'Incapacidad'}
                            {absence.novelty_type === 'work_accident' && 'Accidente Laboral'}
                            {absence.novelty_type === 'maternity_leave' && 'Maternidad'}
                            {absence.novelty_type === 'paternity_leave' && 'Paternidad'}
                            {absence.novelty_type === 'unpaid_leave' && 'Licencia No Remunerada'}
                            {absence.novelty_type === 'absence' && 'Ausencia'}
                          </Badge>
                        </TableCell>
                        <TableCell>{absence.quantity}</TableCell>
                        <TableCell>{new Date(absence.start_date).toLocaleDateString('es-CO')}</TableCell>
                        <TableCell>
                          {absence.end_date ? new Date(absence.end_date).toLocaleDateString('es-CO') : '-'}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
