"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CheckCircle } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"
import { useCurrencyFormat } from "@/hooks/use-currency-format"

interface LoanInstallmentsDialogProps {
  open: boolean
  onClose: () => void
  loanId: string | null
}

export function LoanInstallmentsDialog({ open, onClose, loanId }: LoanInstallmentsDialogProps) {
  const [installments, setInstallments] = useState<any[]>([])
  const [loan, setLoan] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()
  const { formatAmount } = useCurrencyFormat()

  useEffect(() => {
    if (open && loanId) {
      loadInstallments()
      loadLoan()
    }
  }, [open, loanId])

  const loadLoan = async () => {
    if (!loanId) return

    const { data, error } = await supabase
      .from("employee_loans")
      .select("*, employee:employees(first_name, last_name)")
      .eq("id", loanId)
      .single()

    if (!error && data) {
      setLoan(data)
    }
  }

  const loadInstallments = async () => {
    if (!loanId) return

    try {
      const { data, error } = await supabase
        .from("loan_installments")
        .select("*")
        .eq("loan_id", loanId)
        .order("installment_number")

      if (error) throw error
      setInstallments(data || [])
    } catch (error: any) {
      console.error("Error loading installments:", error)
      toast.error("Error al cargar cuotas")
    } finally {
      setLoading(false)
    }
  }

  const handleMarkPaid = async (installmentId: string) => {
    try {
      const { error } = await supabase
        .from("loan_installments")
        .update({
          status: "paid",
          payment_date: new Date().toISOString().split("T")[0],
        })
        .eq("id", installmentId)

      if (error) throw error

      // Update loan progress
      const paidCount = installments.filter((i) => i.status === "paid").length + 1
      const installment = installments.find((i) => i.id === installmentId)

      await supabase
        .from("employee_loans")
        .update({
          paid_installments: paidCount,
          remaining_amount: loan.remaining_amount - (installment?.capital_amount || 0),
          status: paidCount === installments.length ? "paid" : "active",
        })
        .eq("id", loanId)

      toast.success("Cuota marcada como pagada")
      loadInstallments()
      loadLoan()
    } catch (error: any) {
      console.error("Error marking installment as paid:", error)
      toast.error("Error al marcar cuota")
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-7xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>
            Cuotas del Préstamo
            {loan && (
              <div className="text-sm font-normal text-muted-foreground mt-1">
                {loan.employee?.first_name} {loan.employee?.last_name} - {loan.loan_number}
              </div>
            )}
          </DialogTitle>
        </DialogHeader>

        {loading ? (
          <div className="text-center py-8">Cargando...</div>
        ) : (
          <div className="flex-1 overflow-auto">
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-20">Cuota #</TableHead>
                    <TableHead className="w-36">Fecha Vencimiento</TableHead>
                    <TableHead className="w-32 text-right">Monto</TableHead>
                    <TableHead className="w-32 text-right">Capital</TableHead>
                    <TableHead className="w-32 text-right">Interés</TableHead>
                    <TableHead className="w-36">Fecha Pago</TableHead>
                    <TableHead className="w-28">Estado</TableHead>
                    <TableHead className="w-40 text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {installments.map((installment) => (
                    <TableRow key={installment.id}>
                      <TableCell className="font-medium">{installment.installment_number}</TableCell>
                      <TableCell>{new Date(installment.due_date).toLocaleDateString("es-CO")}</TableCell>
                      <TableCell className="text-right">{formatAmount(installment.amount)}</TableCell>
                      <TableCell className="text-right">{formatAmount(installment.capital_amount)}</TableCell>
                      <TableCell className="text-right">{formatAmount(installment.interest_amount)}</TableCell>
                      <TableCell>
                        {installment.payment_date
                          ? new Date(installment.payment_date).toLocaleDateString("es-CO")
                          : "-"}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            installment.status === "paid"
                              ? "default"
                              : installment.status === "overdue"
                                ? "destructive"
                                : "outline"
                          }
                        >
                          {installment.status === "pending" && "Pendiente"}
                          {installment.status === "paid" && "Pagado"}
                          {installment.status === "overdue" && "Vencido"}
                          {installment.status === "cancelled" && "Cancelado"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {installment.status === "pending" && (
                          <Button variant="ghost" size="sm" onClick={() => handleMarkPaid(installment.id)}>
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Marcar Pagado
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
