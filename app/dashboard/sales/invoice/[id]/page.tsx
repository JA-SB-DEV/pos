"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { createBrowserClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { ArrowLeft, Send } from "lucide-react"
import { toast } from "sonner"
import { InvoiceTemplateSelector } from "@/components/invoices/invoice-template-selector"
import { SendInvoiceDialog } from "@/components/invoices/send-invoice-dialog"
import { useCurrency } from "@/lib/contexts/currency-context"

interface InvoiceData {
  id: string
  invoice_number: string
  customer_id: string
  invoice_date: string
  due_date: string
  subtotal: number
  tax_amount: number
  total_amount: number
  status: string
  notes: string | null
  customers: {
    company_name: string
    contact_name: string
    email: string
    phone: string
    address: string
  }
  sales_invoice_items: Array<{
    id: string
    product_id: string
    description: string
    quantity: number
    unit_price: number
    tax_rate: number
    subtotal: number
    products: {
      name: string
      product_code: string
    }
  }>
}

const statusColors = {
  paid: "bg-green-100 text-green-800",
  pending: "bg-yellow-100 text-yellow-800",
  draft: "bg-gray-100 text-gray-800",
  overdue: "bg-red-100 text-red-800",
}

const statusLabels = {
  paid: "Pagada",
  pending: "Pendiente",
  draft: "Borrador",
  overdue: "Vencida",
}

export default function InvoiceDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [invoice, setInvoice] = useState<InvoiceData | null>(null)
  const [loading, setLoading] = useState(true)
  const [showSendDialog, setShowSendDialog] = useState(false)
  const [templateFormat, setTemplateFormat] = useState<"carta" | "a4" | "thermal">("carta")
  const { selectedCurrency, exchangeRates, convertAmount } = useCurrency()

  useEffect(() => {
    loadInvoice()
  }, [params.id])

  async function loadInvoice() {
    const supabase = createBrowserClient()
    const { data, error } = await supabase
      .from("sales_invoices")
      .select(`
        *,
        customers (
          company_name,
          contact_name,
          email,
          phone,
          address
        ),
        sales_invoice_items (
          id,
          product_id,
          description,
          quantity,
          unit_price,
          tax_rate,
          subtotal,
          products (
            name,
            product_code
          )
        )
      `)
      .eq("id", params.id)
      .single()

    if (error) {
      console.error("Error loading invoice:", error)
      toast.error("Error al cargar la factura")
    } else {
      setInvoice(data)
    }
    setLoading(false)
  }

  const handlePrint = () => {
    window.print()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando factura...</p>
        </div>
      </div>
    )
  }

  if (!invoice) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <p className="text-xl text-gray-600">Factura no encontrada</p>
          <Button onClick={() => router.push("/dashboard/sales")} className="mt-4">
            Volver a ventas
          </Button>
        </div>
      </div>
    )
  }

  const totalInForeignCurrency = convertAmount(invoice?.total_amount || 0, "COP", selectedCurrency)
  const showEquivalent = selectedCurrency !== "COP"

  return (
    <div className="space-y-6">
      {/* Header con acciones - NO SE IMPRIME */}
      <div className="flex items-center justify-between print:hidden">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => router.push("/dashboard/sales")}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Factura {invoice.invoice_number}</h1>
            <p className="text-muted-foreground">
              Cliente: {invoice.customers.company_name || invoice.customers.contact_name}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <InvoiceTemplateSelector invoiceNumber={invoice.invoice_number} />

          <Button onClick={() => setShowSendDialog(true)}>
            <Send className="h-4 w-4 mr-2" />
            Enviar
          </Button>
        </div>
      </div>

      <SendInvoiceDialog
        open={showSendDialog}
        onOpenChange={setShowSendDialog}
        invoiceId={invoice.id}
        invoiceNumber={invoice.invoice_number}
        customerEmail={invoice.customers.email}
        customerPhone={invoice.customers.phone}
        customerName={invoice.customers.company_name || invoice.customers.contact_name}
      />

      <div id="invoice-print-area" className="invoice-print-container">
        {/* Contenido imprimible */}
        <div
          className="rounded-lg shadow-sm print:shadow-none print:rounded-none"
          style={{
            backgroundColor: "#ffffff",
            padding: "32px",
            color: "#1a1a1a",
          }}
        >
          {/* Encabezado de la factura */}
          <div className="flex justify-between items-start mb-8">
            <div>
              <h2 className="text-3xl font-bold" style={{ color: "#0f172a" }}>
                Kyros ERP
              </h2>
              <p className="mt-2" style={{ color: "#64748b" }}>
                Sistema de Gestión Empresarial
              </p>
            </div>
            <div className="text-right">
              <h3 className="text-2xl font-bold" style={{ color: "#0f172a" }}>
                FACTURA
              </h3>
              <p className="mt-1" style={{ color: "#334155" }}>
                #{invoice.invoice_number}
              </p>
              <span
                className={`inline-block px-3 py-1 rounded-full text-sm font-medium mt-2 ${
                  statusColors[invoice.status as keyof typeof statusColors]
                }`}
              >
                {statusLabels[invoice.status as keyof typeof statusLabels]}
              </span>
            </div>
          </div>

          <Separator className="mb-8" style={{ backgroundColor: "#e2e8f0" }} />

          {/* Información del cliente y fechas */}
          <div className="grid grid-cols-2 gap-8 mb-8">
            <div>
              <h4 className="font-semibold mb-2" style={{ color: "#0f172a" }}>
                Facturar a:
              </h4>
              <p className="font-medium" style={{ color: "#1e293b" }}>
                {invoice.customers.company_name || invoice.customers.contact_name}
              </p>
              {invoice.customers.contact_name && invoice.customers.company_name && (
                <p style={{ color: "#64748b" }}>{invoice.customers.contact_name}</p>
              )}
              <p style={{ color: "#64748b" }}>{invoice.customers.email}</p>
              <p style={{ color: "#64748b" }}>{invoice.customers.phone}</p>
              {invoice.customers.address && (
                <p className="mt-2" style={{ color: "#64748b" }}>
                  {invoice.customers.address}
                </p>
              )}
            </div>
            <div>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="font-semibold" style={{ color: "#0f172a" }}>
                    Fecha de emisión:
                  </span>
                  <span style={{ color: "#334155" }}>{new Date(invoice.invoice_date).toLocaleDateString("es-CO")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-semibold" style={{ color: "#0f172a" }}>
                    Fecha de vencimiento:
                  </span>
                  <span style={{ color: "#334155" }}>{new Date(invoice.due_date).toLocaleDateString("es-CO")}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Tabla de productos */}
          <div className="mb-8">
            <table className="w-full" style={{ backgroundColor: "#ffffff" }}>
              <thead>
                <tr style={{ borderBottom: "2px solid #cbd5e1" }}>
                  <th className="text-left py-3 font-semibold" style={{ color: "#0f172a" }}>
                    Producto
                  </th>
                  <th className="text-right py-3 font-semibold" style={{ color: "#0f172a" }}>
                    Cantidad
                  </th>
                  <th className="text-right py-3 font-semibold" style={{ color: "#0f172a" }}>
                    Precio Unit.
                  </th>
                  <th className="text-right py-3 font-semibold" style={{ color: "#0f172a" }}>
                    IVA
                  </th>
                  <th className="text-right py-3 font-semibold" style={{ color: "#0f172a" }}>
                    Subtotal
                  </th>
                </tr>
              </thead>
              <tbody>
                {invoice.sales_invoice_items.map((item) => (
                  <tr key={item.id} style={{ borderBottom: "1px solid #e2e8f0" }}>
                    <td className="py-3">
                      <p className="font-medium" style={{ color: "#1e293b" }}>
                        {item.products.name}
                      </p>
                      <p className="text-sm" style={{ color: "#64748b" }}>
                        {item.description}
                      </p>
                    </td>
                    <td className="text-right py-3" style={{ color: "#334155" }}>
                      {item.quantity}
                    </td>
                    <td className="text-right py-3" style={{ color: "#334155" }}>
                      ${item.unit_price.toLocaleString("es-CO")}
                    </td>
                    <td className="text-right py-3" style={{ color: "#334155" }}>
                      {item.tax_rate}%
                    </td>
                    <td className="text-right py-3" style={{ color: "#334155" }}>
                      ${item.subtotal.toLocaleString("es-CO")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totales */}
          <div className="flex justify-end mb-8">
            <div className="w-80 space-y-2">
              <div className="flex justify-between" style={{ color: "#334155" }}>
                <span>Subtotal:</span>
                <span className="font-medium">${invoice.subtotal.toLocaleString("es-CO")} COP</span>
              </div>
              <div className="flex justify-between" style={{ color: "#334155" }}>
                <span>IVA (19%):</span>
                <span className="font-medium">${invoice.tax_amount.toLocaleString("es-CO")} COP</span>
              </div>
              <Separator style={{ backgroundColor: "#e2e8f0" }} />
              <div className="flex justify-between text-lg font-bold" style={{ color: "#0f172a" }}>
                <span>Total:</span>
                <span>${invoice.total_amount.toLocaleString("es-CO")} COP</span>
              </div>
              {showEquivalent && (
                <div
                  className="flex justify-between text-sm italic pt-2"
                  style={{ color: "#64748b", borderTop: "1px dashed #e2e8f0" }}
                >
                  <span>Equivalente aprox.:</span>
                  <span>
                    ≈ {selectedCurrency}{" "}
                    {new Intl.NumberFormat("en-US", {
                      style: "currency",
                      currency: selectedCurrency,
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })
                      .format(totalInForeignCurrency)
                      .replace(selectedCurrency, "")
                      .trim()}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Notas */}
          {invoice.notes && (
            <div className="mt-8">
              <h4 className="font-semibold mb-2" style={{ color: "#0f172a" }}>
                Notas:
              </h4>
              <p className="whitespace-pre-wrap" style={{ color: "#64748b" }}>
                {invoice.notes}
              </p>
            </div>
          )}

          {/* Pie de página */}
          <div className="mt-12 pt-8 text-center text-sm" style={{ borderTop: "1px solid #e2e8f0", color: "#64748b" }}>
            <p>Gracias por su negocio</p>
            <p className="mt-1">Para cualquier consulta, contáctenos en contacto@kyroserp.com</p>
          </div>
        </div>
      </div>
    </div>
  )
}
