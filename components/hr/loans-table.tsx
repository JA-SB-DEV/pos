"use client"

import { useState, useEffect } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Edit, Trash2, Eye, Ban } from 'lucide-react'
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"
import { useCurrencyFormat } from "@/hooks/use-currency-format"
import { LoanInstallmentsDialog } from "@/components/hr/loan-installments-dialog"

interface LoansTableProps {
  filter: string
  onEdit: (loan: any) => void
}

export function LoansTable({ filter, onEdit }: LoansTableProps) {
  const [loans, setLoans] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedLoanId, setSelectedLoanId] = useState<string | null>(null)
  const [showInstallments, setShowInstallments] = useState(false)
  const supabase = createClient()
  const { formatAmount } = useCurrencyFormat()

  useEffect(() => {
    loadLoans()
  }, [filter])

  const loadLoans = async () => {
    try {
      const { data, error } = await supabase
        .from("employee_loans")
        .select(`
          *,
          employee:employees(first_name, last_name, employee_code)
        `)
        .eq("status", filter)
        .order("created_at", { ascending: false })

      if (error) throw error
      setLoans(data || [])
    } catch (error: any) {
      console.error("Error loading loans:", error)
      toast.error("Error al cargar préstamos")
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("¿Estás seguro de eliminar este préstamo?")) return

    try {
      const { error } = await supabase.from("employee_loans").delete().eq("id", id)

      if (error) throw error
      toast.success("Préstamo eliminado correctamente")
      loadLoans()
    } catch (error: any) {
      console.error("Error deleting loan:", error)
      toast.error("Error al eliminar préstamo")
    }
  }

  const handleCancel = async (id: string) => {
    if (!confirm("¿Estás seguro de cancelar este préstamo?")) return

    try {
      const { error } = await supabase
        .from("employee_loans")
        .update({ status: "cancelled" })
        .eq("id", id)

      if (error) throw error
      toast.success("Préstamo cancelado")
      loadLoans()
    } catch (error: any) {
      console.error("Error cancelling loan:", error)
      toast.error("Error al cancelar préstamo")
    }
  }

  const handleViewInstallments = (loanId: string) => {
    setSelectedLoanId(loanId)
    setShowInstallments(true)
  }

  if (loading) {
    return <div className="text-center py-8">Cargando...</div>
  }

  return (
    <>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Empleado</TableHead>
              <TableHead>Número</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Monto Total</TableHead>
              <TableHead>Cuota</TableHead>
              <TableHead>Progreso</TableHead>
              <TableHead>Saldo Pendiente</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loans.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                  No hay préstamos {filter === 'active' ? 'activos' : filter === 'paid' ? 'pagados' : 'cancelados'}
                </TableCell>
              </TableRow>
            ) : (
              loans.map((loan) => (
                <TableRow key={loan.id}>
                  <TableCell className="font-medium">
                    {loan.employee?.first_name} {loan.employee?.last_name}
                    <div className="text-xs text-muted-foreground">
                      {loan.employee?.employee_code}
                    </div>
                  </TableCell>
                  <TableCell>{loan.loan_number}</TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {loan.loan_type === 'company_loan' && 'Préstamo Empresa'}
                      {loan.loan_type === 'payroll_deduction' && 'Libranza'}
                      {loan.loan_type === 'garnishment' && 'Embargo'}
                    </Badge>
                  </TableCell>
                  <TableCell>{formatAmount(loan.total_amount)}</TableCell>
                  <TableCell>{formatAmount(loan.installment_amount)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="text-sm">
                        {loan.paid_installments}/{loan.total_installments}
                      </div>
                      <div className="flex-1 bg-gray-200 rounded-full h-2 max-w-[100px]">
                        <div
                          className="bg-blue-600 h-2 rounded-full"
                          style={{
                            width: `${(loan.paid_installments / loan.total_installments) * 100}%`
                          }}
                        />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{formatAmount(loan.remaining_amount)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleViewInstallments(loan.id)}
                        title="Ver cuotas"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      {filter === 'active' && (
                        <>
                          <Button variant="ghost" size="icon" onClick={() => onEdit(loan)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleCancel(loan.id)}
                            title="Cancelar"
                          >
                            <Ban className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(loan.id)}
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

      <LoanInstallmentsDialog
        open={showInstallments}
        onClose={() => {
          setShowInstallments(false)
          setSelectedLoanId(null)
          loadLoans()
        }}
        loanId={selectedLoanId}
      />
    </>
  )
}
