"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

interface Payment {
  id: string
  payment_number: string
  invoices: {
    invoice_number: string
    customers: {
      company_name?: string
      contact_name?: string
    }
  }
  payment_date: string
  amount: number
  payment_method: string
  reference_number?: string
  notes?: string
}

interface PaymentsTableProps {
  payments: Payment[]
}

export function PaymentsTable({ payments }: PaymentsTableProps) {
  const getPaymentMethodLabel = (method: string) => {
    const methods: Record<string, string> = {
      cash: "Efectivo",
      card: "Tarjeta",
      transfer: "Transferencia",
      check: "Cheque",
    }
    return methods[method] || method
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Número</TableHead>
            <TableHead>Factura</TableHead>
            <TableHead>Cliente</TableHead>
            <TableHead>Fecha</TableHead>
            <TableHead>Método</TableHead>
            <TableHead className="text-right">Monto</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {payments.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="text-center text-muted-foreground">
                No hay pagos registrados
              </TableCell>
            </TableRow>
          ) : (
            payments.map((payment) => (
              <TableRow key={payment.id}>
                <TableCell className="font-medium">{payment.payment_number}</TableCell>
                <TableCell>{payment.invoices?.invoice_number}</TableCell>
                <TableCell>
                  {payment.invoices?.customers?.company_name || payment.invoices?.customers?.contact_name || "N/A"}
                </TableCell>
                <TableCell>{new Date(payment.payment_date).toLocaleDateString("es-CO")}</TableCell>
                <TableCell>
                  <Badge variant="outline">{getPaymentMethodLabel(payment.payment_method)}</Badge>
                </TableCell>
                <TableCell className="text-right">${payment.amount.toLocaleString("es-CO")}</TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}
