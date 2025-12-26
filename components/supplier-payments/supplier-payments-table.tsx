"use client"

import { useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, Eye, Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { createBrowserClient } from "@/lib/supabase/client"
import { useToast } from "@/hooks/use-toast"

type SupplierPayment = {
  id: string
  payment_number: string
  payment_date: string
  amount: number
  payment_method: string
  status: string
  reference?: string
  suppliers: { company_name: string } | null
  purchase_orders?: { order_number: string; total_amount: number }
}

export function SupplierPaymentsTable({ payments }: { payments: SupplierPayment[] }) {
  const [search, setSearch] = useState("")
  const router = useRouter()
  const { toast } = useToast()
  const supabase = createBrowserClient()

  const validPayments = payments.filter(payment => payment.suppliers !== null)
  
  const filteredPayments = validPayments.filter(
    (payment) =>
      payment.payment_number.toLowerCase().includes(search.toLowerCase()) ||
      payment.suppliers?.company_name?.toLowerCase().includes(search.toLowerCase()) ||
      payment.purchase_orders?.order_number?.toLowerCase().includes(search.toLowerCase()),
  )

  const handleDelete = async (id: string) => {
    if (!confirm("¿Estás seguro de eliminar este pago?")) return

    const { error } = await supabase.from("supplier_payments").delete().eq("id", id)

    if (error) {
      toast({
        title: "Error",
        description: "No se pudo eliminar el pago",
        variant: "destructive",
      })
    } else {
      toast({
        title: "Pago eliminado",
        description: "El pago ha sido eliminado exitosamente",
      })
      router.refresh()
    }
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive"> = {
      completed: "default",
      pending: "secondary",
      cancelled: "destructive",
    }
    const labels: Record<string, string> = {
      completed: "Completado",
      pending: "Pendiente",
      cancelled: "Cancelado",
    }
    return <Badge variant={variants[status]}>{labels[status] || status}</Badge>
  }

  const getPaymentMethodLabel = (method: string) => {
    const labels: Record<string, string> = {
      cash: "Efectivo",
      bank_transfer: "Transferencia",
      check: "Cheque",
      credit_card: "Tarjeta",
      direct_deposit: "Depósito",
    }
    return labels[method] || method
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar por número de pago, proveedor u orden..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Número</TableHead>
              <TableHead>Proveedor</TableHead>
              <TableHead>Orden de Compra</TableHead>
              <TableHead>Fecha</TableHead>
              <TableHead>Monto</TableHead>
              <TableHead>Método</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredPayments.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center text-muted-foreground">
                  No se encontraron pagos
                </TableCell>
              </TableRow>
            ) : (
              filteredPayments.map((payment) => (
                <TableRow key={payment.id}>
                  <TableCell className="font-medium">{payment.payment_number}</TableCell>
                  <TableCell>{payment.suppliers?.company_name || "N/A"}</TableCell>
                  <TableCell>{payment.purchase_orders?.order_number || "N/A"}</TableCell>
                  <TableCell>{new Date(payment.payment_date).toLocaleDateString("es-CO")}</TableCell>
                  <TableCell>${Number(payment.amount).toLocaleString("es-CO")}</TableCell>
                  <TableCell>{getPaymentMethodLabel(payment.payment_method)}</TableCell>
                  <TableCell>{getStatusBadge(payment.status)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" title="Ver detalles">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(payment.id)} title="Eliminar">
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
    </div>
  )
}
