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

interface ExpensesTableProps {
  expenses: any[]
  loading: boolean
  onEdit: (expense: any) => void
  onRefresh: () => void
}

const CATEGORY_LABELS: Record<string, string> = {
  office_supplies: "Suministros de oficina",
  utilities: "Servicios públicos",
  rent: "Alquiler",
  salaries: "Salarios",
  marketing: "Marketing",
  travel: "Viajes",
  equipment: "Equipo",
  maintenance: "Mantenimiento",
  insurance: "Seguros",
  taxes: "Impuestos",
  other: "Otros",
}

export function ExpensesTable({ expenses, loading, onEdit, onRefresh }: ExpensesTableProps) {
  const supabase = createClient()

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase.from("expenses").delete().eq("id", id)

      if (error) throw error
      toast.success("Gasto eliminado")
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
    return <div className="text-center py-8">Cargando gastos...</div>
  }

  if (expenses.length === 0) {
    return <div className="text-center py-8 text-muted-foreground">No hay gastos registrados</div>
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Número</TableHead>
            <TableHead>Fecha</TableHead>
            <TableHead>Descripción</TableHead>
            <TableHead>Categoría</TableHead>
            <TableHead>Proveedor</TableHead>
            <TableHead>Monto</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead className="text-right">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {expenses.map((expense) => (
            <TableRow key={expense.id}>
              <TableCell className="font-medium">{expense.expense_number}</TableCell>
              <TableCell>{formatDate(expense.payment_date)}</TableCell>
              <TableCell>{expense.description}</TableCell>
              <TableCell>{CATEGORY_LABELS[expense.category] || expense.category}</TableCell>
              <TableCell>{expense.suppliers?.company_name || "N/A"}</TableCell>
              <TableCell>{formatCurrency(expense.amount)}</TableCell>
              <TableCell>
                <Badge
                  variant={
                    expense.status === "paid" ? "default" : expense.status === "pending" ? "secondary" : "destructive"
                  }
                >
                  {expense.status === "paid" ? "Pagado" : expense.status === "pending" ? "Pendiente" : "Cancelado"}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button variant="ghost" size="icon" onClick={() => onEdit(expense)}>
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
                          Esta acción no se puede deshacer. Se eliminará el gasto permanentemente.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleDelete(expense.id)}>Eliminar</AlertDialogAction>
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
