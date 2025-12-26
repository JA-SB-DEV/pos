import { createServerClient } from "@/lib/supabase/server"
import { CustomerDetailView } from "@/components/customers/customer-detail-view"
import { notFound, redirect } from 'next/navigation'

export default async function CustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params
  
  if (resolvedParams.id === "new") {
    redirect("/dashboard/customers/new")
  }

  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
  if (!uuidRegex.test(resolvedParams.id)) {
    notFound()
  }

  const supabase = await createServerClient()

  const { data: customer, error } = await supabase.from("customers").select("*").eq("id", resolvedParams.id).single()

  if (error || !customer) {
    notFound()
  }

  // Obtener facturas relacionadas
  const { data: invoices } = await supabase
    .from("sales_invoices")
    .select("id, invoice_number, invoice_date, total_amount, status, payment_status")
    .eq("customer_id", resolvedParams.id)
    .order("invoice_date", { ascending: false })
    .limit(10)

  return <CustomerDetailView customer={customer} invoices={invoices || []} />
}
