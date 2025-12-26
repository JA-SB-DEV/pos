"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Edit, Trash2 } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

interface PayrollTableProps {
  payrolls: any[]
  loading: boolean
  onEdit: (payroll: any) => void
  onRefresh: () => void
}

export function PayrollTable({ payrolls, loading, onEdit, onRefresh }: PayrollTableProps) {
  const supabase = createClient()

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase.from("payroll").delete().eq("id", id)

      if (error) throw error
      toast.success("Nómina eliminada")
      onRefresh()
    } catch (error: any) {
      toast.error(error.message)
    }
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    }).format(value)
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("es-CO")
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent mb-4"></div>
          <p className="text-muted-foreground">Cargando nóminas...</p>
        </div>
      </div>
    )
  }

  if (payrolls.length === 0) {
    return <div className="text-center py-8 text-muted-foreground">No hay nóminas registradas</div>
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Número</TableHead>
            <TableHead>Empleado</TableHead>
            <TableHead>Período</TableHead>
            <TableHead>Fecha de Pago</TableHead>
            <TableHead>Salario Neto</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead className="text-right">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {payrolls.map((payroll) => (
            <TableRow key={payroll.id}>
              <TableCell className="font-medium">{payroll.payroll_number}</TableCell>
              <TableCell>
                {payroll.employees ? (
                  <div>
                    <div className="font-medium">
                      {payroll.employees.first_name} {payroll.employees.last_name}
                    </div>
                    <div className="text-sm text-muted-foreground">{payroll.employees.employee_code}</div>
                  </div>
                ) : (
                  "N/A"
                )}
              </TableCell>
              <TableCell>
                {formatDate(payroll.period_start)} - {formatDate(payroll.period_end)}
              </TableCell>
              <TableCell>{formatDate(payroll.payment_date)}</TableCell>
              <TableCell className="font-semibold">{formatCurrency(payroll.net_salary)}</TableCell>
              <TableCell>
                <Badge
                  variant={
                    payroll.status === "paid" ? "default" : payroll.status === "pending" ? "secondary" : "destructive"
                  }
                >
                  {payroll.status === "paid" ? "Pagado" : payroll.status === "pending" ? "Pendiente" : "Cancelado"}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button variant="ghost" size="icon" onClick={() => onEdit(payroll)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Esta acción no se puede deshacer. Se eliminará la nómina permanentemente.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleDelete(payroll.id)}>Eliminar</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
