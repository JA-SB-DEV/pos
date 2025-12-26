import { type NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@/lib/supabase/server"
import { generateInvoiceXML, generateCreditNoteXML } from "@/lib/dian/xml-generator"

export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const body = await request.json()
    const { document_type, document_id } = body

    if (!document_type || !document_id) {
      return NextResponse.json({ error: "Faltan parámetros requeridos" }, { status: 400 })
    }

    // Obtener configuración DIAN
    const { data: config, error: configError } = await supabase
      .from("dian_company_config")
      .select("*")
      .eq("is_active", true)
      .single()

    if (configError || !config) {
      return NextResponse.json({ error: "Configuración DIAN no encontrada" }, { status: 400 })
    }

    // Obtener resolución activa
    const { data: resolution, error: resolutionError } = await supabase
      .from("dian_resolutions")
      .select("*")
      .eq("document_type", document_type === "credit_note" ? "credit_note" : "invoice")
      .eq("is_active", true)
      .single()

    if (resolutionError || !resolution) {
      return NextResponse.json({ error: "Resolución de facturación no encontrada" }, { status: 400 })
    }

    // Verificar que no se haya agotado el rango
    if (resolution.current_number >= resolution.range_to) {
      return NextResponse.json({ error: "Se agotó el rango de numeración de la resolución" }, { status: 400 })
    }

    // Verificar vigencia de la resolución
    if (new Date(resolution.valid_to) < new Date()) {
      return NextResponse.json({ error: "La resolución de facturación ha vencido" }, { status: 400 })
    }

    // Obtener datos del documento (factura o nota crédito)
    let documentData: any
    let customerData: any

    if (document_type === "invoice") {
      const { data: invoice, error: invoiceError } = await supabase
        .from("sales_invoices")
        .select(`
          *,
          customer:customers(*),
          items:sales_invoice_items(*)
        `)
        .eq("id", document_id)
        .single()

      if (invoiceError || !invoice) {
        return NextResponse.json({ error: "Factura no encontrada" }, { status: 404 })
      }

      documentData = invoice
      customerData = invoice.customer
    } else if (document_type === "credit_note") {
      const { data: creditNote, error: creditNoteError } = await supabase
        .from("credit_notes")
        .select(`
          *,
          customer:customers(*),
          items:credit_note_items(*)
        `)
        .eq("id", document_id)
        .single()

      if (creditNoteError || !creditNote) {
        return NextResponse.json({ error: "Nota crédito no encontrada" }, { status: 404 })
      }

      documentData = creditNote
      customerData = creditNote.customer
    } else {
      return NextResponse.json({ error: "Tipo de documento no soportado" }, { status: 400 })
    }

    // Preparar datos para generar XML
    const invoiceData = {
      id: documentData.id,
      invoice_number: documentData.invoice_number || documentData.credit_note_number,
      invoice_date: documentData.invoice_date || documentData.credit_note_date,
      due_date: documentData.due_date || documentData.credit_note_date,
      currency_code: documentData.currency_code || "COP",
      payment_method: documentData.payment_method,
      notes: documentData.notes,
      subtotal: documentData.subtotal,
      tax_amount: documentData.tax_amount,
      discount_amount: documentData.discount_amount || 0,
      total_amount: documentData.total_amount,
      customer: {
        id: customerData?.id,
        customer_type: customerData?.customer_type || "individual",
        company_name: customerData?.company_name,
        contact_name: customerData?.contact_name,
        tax_id: customerData?.tax_id,
        email: customerData?.email,
        phone: customerData?.phone,
        address: customerData?.address,
        city: customerData?.city,
        state: customerData?.state,
        country: customerData?.country,
        postal_code: customerData?.postal_code,
      },
      items: documentData.items.map((item: any) => ({
        id: item.id,
        product_id: item.product_id,
        description: item.description,
        quantity: item.quantity,
        unit_price: item.unit_price,
        tax_rate: item.tax_rate || 19,
        tax_amount: item.tax_amount || 0,
        subtotal: item.subtotal,
        total: item.total,
        discount_percent: item.discount_percent || 0,
      })),
    }

    // Generar XML
    let result
    if (document_type === "credit_note") {
      result = generateCreditNoteXML(documentData, invoiceData, config, resolution)
    } else {
      result = generateInvoiceXML(invoiceData, config, resolution)
    }

    // Incrementar consecutivo de la resolución
    const { error: updateError } = await supabase
      .from("dian_resolutions")
      .update({
        current_number: resolution.current_number + 1,
        updated_at: new Date().toISOString(),
      })
      .eq("id", resolution.id)

    if (updateError) {
      console.error("[v0] Error updating resolution:", updateError)
    }

    // Guardar documento DIAN
    const { data: dianDoc, error: dianError } = await supabase
      .from("dian_documents")
      .insert({
        document_type,
        document_id,
        prefix: result.prefix,
        number: result.number,
        cufe: result.cufe,
        qr_code: result.qrContent,
        xml_content: result.xml,
        dian_status: "pending",
        issue_date: new Date().toISOString(),
        created_by: user.id,
      })
      .select()
      .single()

    if (dianError) {
      console.error("[v0] Error saving DIAN document:", dianError)
      return NextResponse.json({ error: "Error al guardar documento DIAN" }, { status: 500 })
    }

    // Log del evento
    await supabase.from("dian_event_log").insert({
      document_id: dianDoc.id,
      event_type: "generation",
      event_data: {
        cufe: result.cufe,
        prefix: result.prefix,
        number: result.number,
      },
    })

    return NextResponse.json({
      success: true,
      document_id: dianDoc.id,
      cufe: result.cufe,
      prefix: result.prefix,
      number: result.number,
      full_number: `${result.prefix}${result.number}`,
      qr_content: result.qrContent,
      xml: result.xml,
    })
  } catch (error: any) {
    console.error("[v0] Error generating DIAN XML:", error)
    return NextResponse.json({ error: error.message || "Error interno" }, { status: 500 })
  }
}
