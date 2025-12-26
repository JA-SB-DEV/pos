import { createServerClient } from "@/lib/supabase/server"
import { NewPaymentForm } from "@/components/payments/new-payment-form"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export default async function NewPaymentPage() {
  const supabase = await createServerClient()

  const { data: invoices, error } = await supabase
    .from("sales_invoices")
    .select("id, invoice_number, invoice_date, total_amount, paid_amount, customers(company_name, contact_name)")
    .in("payment_status", ["pending", "partial"])
    .order("invoice_date", { ascending: false })

  if (error) {
    console.error("[v0] Error loading invoices:", error)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/payments">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">Registrar Pago</h1>
          <p className="text-muted-foreground">Registra un pago recibido de una factura</p>
        </div>
      </div>

      <NewPaymentForm invoices={invoices || []} />
    </div>
  )
}
