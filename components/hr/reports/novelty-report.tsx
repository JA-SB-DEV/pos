"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Download, Clock } from 'lucide-react'
import { createClient } from "@/lib/supabase/client"
import { useCurrencyFormat } from "@/hooks/use-currency-format"
import { toast } from "sonner"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export function NoveltyReport() {
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [novelties, setNovelties] = useState<any[]>([])
  const [summary, setSummary] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const supabase = createClient()
  const { formatAmount } = useCurrencyFormat()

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
          employee:employees(first_name, last_name, employee_code)
        `)
        .gte("start_date", startDate)
        .lte("start_date", endDate)
        .in("novelty_type", [
          'extra_hours_day',
          'extra_hours_night',
          'extra_hours_sunday',
          'extra_hours_holiday',
          'night_surcharge',
          'sunday_surcharge',
          'holiday_surcharge'
        ])
        .eq("status", "approved")

      if (error) throw error

      // Calculate summary
      const totalHours = data?.reduce((sum, n) => sum + (n.quantity || 0), 0) || 0
      const totalValue = data?.reduce((sum, n) => sum + (n.total_value || 0), 0) || 0
      const employeesCount = new Set(data?.map(n => n.employee_id) || []).size

      setSummary({ totalHours, totalValue, employeesCount })
      setNovelties(data || [])

    } catch (error: any) {
      console.error("Error loading novelty report:", error)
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
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Horas Extras</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary.totalHours.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">
                {summary.employeesCount} empleados
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Valor Total</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatAmount(summary.totalValue)}</div>
              <p className="text-xs text-muted-foreground">
                Horas extras y recargos
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Promedio por Hora</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatAmount(summary.totalHours > 0 ? summary.totalValue / summary.totalHours : 0)}
              </div>
              <p className="text-xs text-muted-foreground">
                Valor promedio
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Detalle de Horas Extras y Recargos</CardTitle>
          <CardDescription>
            Todas las novedades aprobadas del período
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
                    <TableHead>Tipo</TableHead>
                    <TableHead>Cantidad (hrs)</TableHead>
                    <TableHead>Valor Unitario</TableHead>
                    <TableHead>Valor Total</TableHead>
                    <TableHead>Fecha</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {novelties.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        No hay horas extras registradas en este período
                      </TableCell>
                    </TableRow>
                  ) : (
                    novelties.map((novelty) => (
                      <TableRow key={novelty.id}>
                        <TableCell className="font-medium">
                          {novelty.employee?.first_name} {novelty.employee?.last_name}
                        </TableCell>
                        <TableCell>
                          {novelty.novelty_type === 'extra_hours_day' && 'HE Diurnas'}
                          {novelty.novelty_type === 'extra_hours_night' && 'HE Nocturnas'}
                          {novelty.novelty_type === 'extra_hours_sunday' && 'HE Dominicales'}
                          {novelty.novelty_type === 'extra_hours_holiday' && 'HE Festivos'}
                          {novelty.novelty_type === 'night_surcharge' && 'Recargo Nocturno'}
                          {novelty.novelty_type === 'sunday_surcharge' && 'Recargo Dominical'}
                          {novelty.novelty_type === 'holiday_surcharge' && 'Recargo Festivo'}
                        </TableCell>
                        <TableCell>{novelty.quantity}</TableCell>
                        <TableCell>{formatAmount(novelty.unit_value || 0)}</TableCell>
                        <TableCell className="font-medium">{formatAmount(novelty.total_value)}</TableCell>
                        <TableCell>{new Date(novelty.start_date).toLocaleDateString('es-CO')}</TableCell>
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
