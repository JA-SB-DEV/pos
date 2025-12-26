"use client"

import { useState, useEffect, use } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Package, User, Calendar, FileText } from "lucide-react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { useCurrency } from "@/lib/contexts/currency-context"

interface ReturnDetail {
  id: string
  return_number: string
  status: string
  total_amount: number
  reason: string
  reason_description: string
  created_at: string
  customer: {
    full_name: string
    company_name: string
    email: string
  }
  invoice: {
    invoice_number: string
    total: number
  }
  return_items: Array<{
    id: string
    quantity: number
    price: number
    return_to_stock: boolean
    product: {
      name: string
      code: string
    }
  }>
  credit_note: {
    credit_note_number: string
    amount: number
    status: string
    credit_note_items: Array<{
      quantity: number
      total: number
    }>
  } | null
}

export default function ReturnDetailPage({ params }: { params: Promise<{ id: string }> | { id: string } }) {
  // Safe handling for params which can be a Promise (Next 15+) or object (older/edge cases)
  const unwrappedParams = use(params instanceof Promise ? params : Promise.resolve(params))
  const { id } = unwrappedParams

  const [returnDetail, setReturnDetail] = useState<ReturnDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const supabase = createClient()
  const { formatAmount } = useCurrency()

  useEffect(() => {
    loadReturnDetail()
  }, [id])

  const loadReturnDetail = async () => {
    try {
      setLoading(true)

      const { data, error } = await supabase
        .from("credit_notes")
        .select(
          `
          *,
          customer:customers(contact_name, company_name, email),
          invoice:sales_invoices(invoice_number, total_amount),
          items:credit_note_items(
            *,
            product:products(name, product_code)
          )
        `,
        )
        .eq("id", id)
        .single()

      if (error) throw error

      const mappedData: ReturnDetail = {
        id: data.id,
        return_number: data.credit_note_number,
        status: data.status,
        total_amount: data.total_amount,
        reason: data.reason || "other",
        reason_description: data.reason_description || "",
        created_at: data.created_at,
        customer: {
          full_name: data.customer?.contact_name || "",
          company_name: data.customer?.company_name || "",
          email: data.customer?.email || "",
        },
        invoice: {
          invoice_number: data.invoice?.invoice_number || "",
          total: data.invoice?.total_amount || 0,
        },
        return_items: (data.items || []).map((item: any) => ({
          id: item.id,
          quantity: item.quantity,
          price: item.unit_price,
          return_to_stock: item.return_to_stock || false,
          product: {
            name: item.product?.name || "",
            code: item.product?.product_code || "",
          },
        })),
        credit_note: {
          credit_note_number: data.credit_note_number,
          amount: data.total_amount,
          status: data.status,
          credit_note_items: (data.items || []).map((item: any) => ({
            quantity: item.quantity,
            total: item.unit_price * item.quantity,
          })),
        },
      }

      setReturnDetail(mappedData)
    } catch (error: any) {
      console.error("Error loading return:", error)
      toast.error("Error al cargar la devolución")
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "approved":
        return "bg-green-100 text-green-800"
      case "rejected":
        return "bg-red-100 text-red-800"
      case "completed":
        return "bg-blue-100 text-blue-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getReasonLabel = (reason: string) => {
    switch (reason) {
      case "defective":
        return "Producto Defectuoso"
      case "damaged":
        return "Producto Dañado"
      case "other":
        return "Otro"
      default:
        return reason
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">Cargando devolución...</p>
        </div>
      </div>
    )
  }

  if (!returnDetail) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <p className="text-muted-foreground">Devolución no encontrada</p>
          <Button onClick={() => router.push("/dashboard/returns")} className="mt-4">
            Volver a Devoluciones
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push("/dashboard/returns")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">{returnDetail.return_number}</h1>
            <p className="text-muted-foreground">Detalle de la devolución</p>
          </div>
        </div>
        <Badge className={getStatusColor(returnDetail.status)}>{returnDetail.status}</Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <User className="h-5 w-5 text-muted-foreground" />
            <h3 className="font-semibold">Cliente</h3>
          </div>
          <div className="space-y-2">
            <p className="font-medium">{returnDetail.customer.company_name || returnDetail.customer.full_name}</p>
            <p className="text-sm text-muted-foreground">{returnDetail.customer.email}</p>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <FileText className="h-5 w-5 text-muted-foreground" />
            <h3 className="font-semibold">Factura Original</h3>
          </div>
          <div className="space-y-2">
            <p className="font-medium">{returnDetail.invoice.invoice_number}</p>
            <p className="text-sm text-muted-foreground">Total: {formatAmount(returnDetail.invoice.total)}</p>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <Calendar className="h-5 w-5 text-muted-foreground" />
            <h3 className="font-semibold">Fecha</h3>
          </div>
          <div className="space-y-2">
            <p className="font-medium">{new Date(returnDetail.created_at).toLocaleDateString()}</p>
            <p className="text-sm text-muted-foreground">{new Date(returnDetail.created_at).toLocaleTimeString()}</p>
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <h3 className="font-semibold mb-4">Motivo de Devolución</h3>
        <div className="space-y-2">
          <p className="font-medium">{getReasonLabel(returnDetail.reason)}</p>
          {returnDetail.reason_description && (
            <p className="text-sm text-muted-foreground">{returnDetail.reason_description}</p>
          )}
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <Package className="h-5 w-5 text-muted-foreground" />
          <h3 className="font-semibold">Productos Devueltos</h3>
        </div>
        <div className="space-y-4">
          {returnDetail.return_items.map((item) => (
            <div key={item.id} className="flex items-center justify-between border-b pb-4 last:border-0">
              <div className="flex-1">
                <p className="font-medium">{item.product.name}</p>
                <p className="text-sm text-muted-foreground">Código: {item.product.code}</p>
                <div className="flex items-center gap-4 mt-2">
                  <span className="text-sm">Cantidad: {item.quantity}</span>
                  <Badge variant={item.return_to_stock ? "default" : "secondary"}>
                    {item.return_to_stock ? "Devuelto a stock" : "No devuelto"}
                  </Badge>
                </div>
              </div>
              <div className="text-right">
                <p className="font-medium">{formatAmount(item.price * item.quantity)}</p>
                <p className="text-sm text-muted-foreground">{formatAmount(item.price)} c/u</p>
              </div>
            </div>
          ))}
        </div>
        <div className="flex justify-between items-center pt-4 border-t mt-4">
          <span className="font-semibold">Total Devolución:</span>
          <span className="text-2xl font-bold">{formatAmount(returnDetail.total_amount)}</span>
        </div>
      </Card>

      {returnDetail.credit_note && (
        <Card className="p-6 bg-green-50">
          <h3 className="font-semibold mb-4">Nota de Crédito</h3>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Número</p>
              <p className="font-medium">{returnDetail.credit_note.credit_note_number}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Monto</p>
              <p className="font-medium">{formatAmount(returnDetail.credit_note.amount)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Estado</p>
              <Badge>{returnDetail.credit_note.status}</Badge>
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}
