import { createServerClient } from "@/lib/supabase/server"
import { NewReturnForm } from "@/components/returns/new-return-form"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default async function NewReturnPage() {
  const supabase = await createServerClient()

  // Get invoices that DON'T have an approved credit note
  const { data: invoicesWithReturns } = await supabase
    .from("credit_notes")
    .select("invoice_id")
    .eq("status", "approved")

  const invoiceIdsWithReturns = invoicesWithReturns?.map((cn) => cn.invoice_id) || []

  // Get paid/partial invoices excluding those with approved returns
  let query = supabase
    .from("sales_invoices")
    .select("*, customers(company_name, contact_name)")
    .in("payment_status", ["paid", "partial"])
    .order("invoice_date", { ascending: false })
    .limit(100)

  // If there are invoices with returns, exclude them
  if (invoiceIdsWithReturns.length > 0) {
    query = query.not("id", "in", `(${invoiceIdsWithReturns.join(",")})`)
  }

  const { data: invoices } = await query

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/returns">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">Nueva Devolución</h1>
          <p className="text-muted-foreground">Crea una nota de crédito para una devolución de productos</p>
        </div>
      </div>

      <NewReturnForm invoices={invoices || []} />
    </div>
  )
}
