"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from 'next/navigation'
import { createBrowserClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, FileText, CheckCircle, XCircle, Printer } from 'lucide-react'
import Link from "next/link"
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
} from "@/components/ui/alert-dialog"

interface Quote {
  id: string
  quote_number: string
  quote_date: string
  valid_until: string
  subtotal: number
  discount_amount: number
  tax_amount: number
  total_amount: number
  status: string
  notes: string
  terms_and_conditions: string
  converted_to_invoice_id: string | null
  customer: {
    contact_name: string
    company_name: string
    email: string
    phone: string
    address: string
  }
}

interface QuoteItem {
  id: string
  product: {
    name: string
    product_code: string
  }
  description: string
  quantity: number
  unit_price: number
  discount_percent: number
  subtotal: number
  tax_amount: number
  total: number
}

export default function QuoteDetailPage() {
  const params = useParams()
  const router = useRouter()
  const supabase = createBrowserClient()

  const [quote, setQuote] = useState<Quote | null>(null)
  const [items, setItems] = useState<QuoteItem[]>([])
  const [loading, setLoading] = useState(true)
  const [converting, setConverting] = useState(false)
  const [showConvertDialog, setShowConvertDialog] = useState(false)
  const [showApproveDialog, setShowApproveDialog] = useState(false)
  const [showRejectDialog, setShowRejectDialog] = useState(false)

  useEffect(() => {
    const id = params.id as string
    
    // Redirect if id is "new"
    if (id === 'new') {
      router.push('/dashboard/quotes/new')
      return
    }
    
    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    if (!uuidRegex.test(id)) {
      toast.error('ID de cotización inválido')
      router.push('/dashboard/quotes')
      return
    }
    
    loadQuote()
  }, [params.id])

  async function loadQuote() {
    try {
      const { data: quoteData, error: quoteError } = await supabase
        .from("quotes")
        .select(`
          *,
          customer:customers(contact_name, company_name, email, phone, address)
        `)
        .eq("id", params.id)
        .single()

      if (quoteError) throw quoteError

      const { data: itemsData, error: itemsError } = await supabase
        .from("quote_items")
        .select(`
          *,
          product:products(name, product_code)
        `)
        .eq("quote_id", params.id)

      if (itemsError) throw itemsError

      setQuote(quoteData)
      setItems(itemsData || [])
    } catch (error) {
      console.error("Error loading quote:", error)
      toast.error("Error al cargar la cotización")
    } finally {
      setLoading(false)
    }
  }

  async function handleConvertToInvoice() {
    if (!quote) return
    setConverting(true)

    try {
      // Generate invoice number
      const { count } = await supabase.from("sales_invoices").select("*", { count: "exact", head: true })
      const invoiceNumber = `INV-${String((count || 0) + 1).padStart(6, "0")}`

      const {
        data: { user },
      } = await supabase.auth.getUser()

      // Create invoice
      const { data: invoice, error: invoiceError } = await supabase
        .from("sales_invoices")
        .insert({
          invoice_number: invoiceNumber,
          customer_id: quote.customer_id,
          invoice_date: new Date().toISOString().split("T")[0],
          due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
          subtotal: quote.subtotal,
          discount_amount: quote.discount_amount,
          tax_amount: quote.tax_amount,
          total_amount: quote.total_amount,
          status: "draft",
          notes: `Convertida desde cotización ${quote.quote_number}${quote.notes ? "\n\n" + quote.notes : ""}`,
          created_by: user?.id,
        })
        .select()
        .single()

      if (invoiceError) throw invoiceError

      // Create invoice items
      const itemsToInsert = items.map((item) => ({
        invoice_id: invoice.id,
        product_id: item.product_id,
        description: item.description,
        quantity: item.quantity,
        unit_price: item.unit_price,
        discount_percent: item.discount_percent,
        subtotal: item.subtotal,
        tax_rate: item.tax_amount / item.subtotal,
        tax_amount: item.tax_amount,
        total: item.total,
      }))

      const { error: itemsError } = await supabase.from("sales_invoice_items").insert(itemsToInsert)

      if (itemsError) throw itemsError

      // Update quote status
      const { error: updateError } = await supabase
        .from("quotes")
        .update({
          status: "converted",
          converted_to_invoice_id: invoice.id,
          converted_at: new Date().toISOString(),
        })
        .eq("id", quote.id)

      if (updateError) throw updateError

      // Create inventory movements
      for (const item of items) {
        await supabase.rpc("create_inventory_movement", {
          p_product_id: item.product_id,
          p_movement_type: "sale",
          p_quantity: item.quantity,
          p_unit_cost: item.unit_price,
          p_reference_id: invoice.id,
          p_reference_type: "sale",
          p_notes: `Venta desde cotización ${quote.quote_number}`,
          p_user_id: user?.id || null,
        })
      }

      toast.success("Cotización convertida a factura exitosamente")
      router.push(`/dashboard/sales/invoice/${invoice.id}`)
    } catch (error) {
      console.error("Error converting quote:", error)
      toast.error("Error al convertir la cotización")
    } finally {
      setConverting(false)
      setShowConvertDialog(false)
    }
  }

  async function handleApprove() {
    if (!quote) return

    try {
      const { error } = await supabase.from("quotes").update({ status: "approved" }).eq("id", quote.id)

      if (error) throw error

      toast.success("Cotización aprobada")
      loadQuote()
    } catch (error) {
      console.error("Error approving quote:", error)
      toast.error("Error al aprobar la cotización")
    } finally {
      setShowApproveDialog(false)
    }
  }

  async function handleReject() {
    if (!quote) return

    try {
      const { error } = await supabase.from("quotes").update({ status: "rejected" }).eq("id", quote.id)

      if (error) throw error

      toast.success("Cotización rechazada")
      loadQuote()
    } catch (error) {
      console.error("Error rejecting quote:", error)
      toast.error("Error al rechazar la cotización")
    } finally {
      setShowRejectDialog(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-muted-foreground">Cargando...</div>
      </div>
    )
  }

  if (!quote) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-muted-foreground">Cotización no encontrada</div>
      </div>
    )
  }

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { label: string; variant: any }> = {
      pending: { label: "Pendiente", variant: "secondary" },
      approved: { label: "Aprobada", variant: "default" },
      rejected: { label: "Rechazada", variant: "destructive" },
      expired: { label: "Vencida", variant: "outline" },
      converted: { label: "Convertida", variant: "default" },
    }
    const config = statusConfig[status] || { label: status, variant: "secondary" }
    return <Badge variant={config.variant}>{config.label}</Badge>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" asChild>
            <Link href="/dashboard/quotes">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Cotización {quote.quote_number}</h1>
            <p className="text-muted-foreground">{getStatusBadge(quote.status)}</p>
          </div>
        </div>
        <div className="flex gap-2">
          {quote.status === "pending" && (
            <>
              <Button variant="outline" onClick={() => setShowApproveDialog(true)}>
                <CheckCircle className="h-4 w-4 mr-2" />
                Aprobar
              </Button>
              <Button variant="outline" onClick={() => setShowRejectDialog(true)}>
                <XCircle className="h-4 w-4 mr-2" />
                Rechazar
              </Button>
            </>
          )}
          {(quote.status === "approved" || quote.status === "pending") && !quote.converted_to_invoice_id && (
            <Button onClick={() => setShowConvertDialog(true)}>
              <FileText className="h-4 w-4 mr-2" />
              Convertir a Factura
            </Button>
          )}
          {quote.converted_to_invoice_id && (
            <Button asChild>
              <Link href={`/dashboard/sales/invoice/${quote.converted_to_invoice_id}`}>Ver Factura</Link>
            </Button>
          )}
          <Button variant="outline" onClick={() => window.print()}>
            <Printer className="h-4 w-4 mr-2" />
            Imprimir
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Información del Cliente</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div>
              <p className="text-sm text-muted-foreground">Empresa</p>
              <p className="font-medium">{quote.customer.company_name || quote.customer.contact_name}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Contacto</p>
              <p>{quote.customer.contact_name}</p>
            </div>
            {quote.customer.email && (
              <div>
                <p className="text-sm text-muted-foreground">Email</p>
                <p>{quote.customer.email}</p>
              </div>
            )}
            {quote.customer.phone && (
              <div>
                <p className="text-sm text-muted-foreground">Teléfono</p>
                <p>{quote.customer.phone}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Detalles de la Cotización</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div>
              <p className="text-sm text-muted-foreground">Fecha de Cotización</p>
              <p className="font-medium">{new Date(quote.quote_date).toLocaleDateString("es-CO")}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Válida Hasta</p>
              <p className="font-medium">{new Date(quote.valid_until).toLocaleDateString("es-CO")}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total</p>
              <p className="text-2xl font-bold">
                ${quote.total_amount.toLocaleString("es-CO", { minimumFractionDigits: 2 })}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Productos</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2">Producto</th>
                  <th className="text-right py-2">Cantidad</th>
                  <th className="text-right py-2">Precio Unit.</th>
                  <th className="text-right py-2">Desc.</th>
                  <th className="text-right py-2">Subtotal</th>
                  <th className="text-right py-2">IVA</th>
                  <th className="text-right py-2">Total</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id} className="border-b">
                    <td className="py-3">
                      <div>
                        <p className="font-medium">{item.product.name}</p>
                        <p className="text-sm text-muted-foreground">{item.description}</p>
                      </div>
                    </td>
                    <td className="text-right">{item.quantity}</td>
                    <td className="text-right">${item.unit_price.toLocaleString("es-CO")}</td>
                    <td className="text-right">{item.discount_percent}%</td>
                    <td className="text-right">${item.subtotal.toLocaleString("es-CO")}</td>
                    <td className="text-right">${item.tax_amount.toLocaleString("es-CO")}</td>
                    <td className="text-right font-medium">${item.total.toLocaleString("es-CO")}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex justify-end">
              <div className="w-64 space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Subtotal:</span>
                  <span>${quote.subtotal.toLocaleString("es-CO", { minimumFractionDigits: 2 })}</span>
                </div>
                {quote.discount_amount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span>Descuento:</span>
                    <span>-${quote.discount_amount.toLocaleString("es-CO", { minimumFractionDigits: 2 })}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span>IVA:</span>
                  <span>${quote.tax_amount.toLocaleString("es-CO", { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between text-lg font-bold border-t pt-2">
                  <span>Total:</span>
                  <span>${quote.total_amount.toLocaleString("es-CO", { minimumFractionDigits: 2 })}</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {quote.notes && (
        <Card>
          <CardHeader>
            <CardTitle>Notas</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap">{quote.notes}</p>
          </CardContent>
        </Card>
      )}

      {quote.terms_and_conditions && (
        <Card>
          <CardHeader>
            <CardTitle>Términos y Condiciones</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap">{quote.terms_and_conditions}</p>
          </CardContent>
        </Card>
      )}

      <AlertDialog open={showConvertDialog} onOpenChange={setShowConvertDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Convertir a Factura</AlertDialogTitle>
            <AlertDialogDescription>
              ¿Estás seguro de convertir esta cotización en una factura de venta? Esta acción creará una nueva factura
              con los mismos productos y actualizará el inventario.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleConvertToInvoice} disabled={converting}>
              {converting ? "Convirtiendo..." : "Convertir"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={showApproveDialog} onOpenChange={setShowApproveDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Aprobar Cotización</AlertDialogTitle>
            <AlertDialogDescription>¿Estás seguro de aprobar esta cotización?</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleApprove}>Aprobar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Rechazar Cotización</AlertDialogTitle>
            <AlertDialogDescription>¿Estás seguro de rechazar esta cotización?</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleReject}>Rechazar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
