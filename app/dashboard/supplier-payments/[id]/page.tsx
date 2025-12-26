"use client"

import { useState, useEffect } from "react"
import { createBrowserClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Building2, Calendar, CreditCard, FileText } from "lucide-react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { useCurrency } from "@/lib/contexts/currency-context"

interface PaymentDetail {
  id: string
  payment_number: string
  amount: number
  payment_method: string
  payment_date: string
  reference: string | null
  notes: string | null
  status: string
  created_at: string
  supplier: {
    company_name: string
    contact_name: string
    email: string
    phone: string
  }
  purchase_order: {
    order_number: string
    total_amount: number
  } | null
}

export default function SupplierPaymentDetailPage({
  params,
}: {
  params: { id: string }
}) {
  const { id } = params
  const [payment, setPayment] = useState<PaymentDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const supabase = createBrowserClient()
  const { formatAmount } = useCurrency()

  useEffect(() => {
    loadPaymentDetail()
  }, [id])

  const loadPaymentDetail = async () => {
    try {
      setLoading(true)

      const { data, error } = await supabase
        .from("supplier_payments")
        .select(
          `
          *,
          supplier:suppliers(company_name, contact_name, email, phone),
          purchase_order:purchase_orders(order_number, total_amount)
        `,
        )
        .eq("id", id)
        .single()

      if (error) throw error

      setPayment(data)
    } catch (error: any) {
      console.error("Error loading payment:", error)
      toast.error("Error al cargar el pago")
    } finally {
      setLoading(false)
    }
  }

  const getPaymentMethodLabel = (method: string) => {
    const methods: Record<string, string> = {
      cash: "Efectivo",
      bank_transfer: "Transferencia Bancaria",
      check: "Cheque",
      credit_card: "Tarjeta de Crédito",
      debit_card: "Tarjeta de Débito",
    }
    return methods[method] || method
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800"
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "cancelled":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">Cargando pago...</p>
        </div>
      </div>
    )
  }

  if (!payment) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <p className="text-muted-foreground">Pago no encontrado</p>
          <Button onClick={() => router.push("/dashboard/supplier-payments")} className="mt-4">
            Volver a Pagos
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push("/dashboard/supplier-payments")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">{payment.payment_number}</h1>
            <p className="text-muted-foreground">Detalle del pago a proveedor</p>
          </div>
        </div>
        <Badge className={getStatusColor(payment.status)}>{payment.status}</Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <Building2 className="h-5 w-5 text-muted-foreground" />
            <h3 className="font-semibold">Proveedor</h3>
          </div>
          <div className="space-y-2">
            <p className="font-medium">{payment.supplier.company_name}</p>
            <p className="text-sm text-muted-foreground">{payment.supplier.contact_name}</p>
            <p className="text-sm text-muted-foreground">{payment.supplier.email}</p>
            {payment.supplier.phone && <p className="text-sm text-muted-foreground">{payment.supplier.phone}</p>}
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <CreditCard className="h-5 w-5 text-muted-foreground" />
            <h3 className="font-semibold">Método de Pago</h3>
          </div>
          <div className="space-y-2">
            <p className="font-medium">{getPaymentMethodLabel(payment.payment_method)}</p>
            {payment.reference && <p className="text-sm text-muted-foreground">Ref: {payment.reference}</p>}
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <Calendar className="h-5 w-5 text-muted-foreground" />
            <h3 className="font-semibold">Fecha de Pago</h3>
          </div>
          <div className="space-y-2">
            <p className="font-medium">{new Date(payment.payment_date).toLocaleDateString()}</p>
            <p className="text-sm text-muted-foreground">
              Registrado: {new Date(payment.created_at).toLocaleDateString()}
            </p>
          </div>
        </Card>
      </div>

      {payment.purchase_order && (
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <FileText className="h-5 w-5 text-muted-foreground" />
            <h3 className="font-semibold">Orden de Compra</h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Número de Orden</p>
              <p className="font-medium">{payment.purchase_order.order_number}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total de la Orden</p>
              <p className="font-medium">{formatAmount(payment.purchase_order.total_amount)}</p>
            </div>
          </div>
        </Card>
      )}

      <Card className="p-6 bg-blue-50">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground mb-1">Monto del Pago</p>
            <p className="text-3xl font-bold">{formatAmount(payment.amount)}</p>
          </div>
        </div>
      </Card>

      {payment.notes && (
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Notas</h3>
          <p className="text-sm text-muted-foreground">{payment.notes}</p>
        </Card>
      )}
    </div>
  )
}
