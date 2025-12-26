import { createServerClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"
import { generateInvoicePDF } from "@/lib/pdf-generator"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const supabase = await createServerClient()
  const { id } = params

  const { data: invoice, error } = await supabase
    .from("sales_invoices")
    .select("*, customers(*), sales_invoice_items(*, products(*))")
    .eq("id", id)
    .single()

  if (error || !invoice) {
    return NextResponse.json({ error: "Factura no encontrada" }, { status: 404 })
  }

  // Generar PDF
  const pdfResult = await generateInvoicePDF(invoice)

  return NextResponse.json(pdfResult)
}
