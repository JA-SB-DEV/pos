import { type NextRequest, NextResponse } from "next/server"
import { Resend } from "resend"
import { createServerClient } from "@/lib/supabase/server"

const resendApiKey = process.env.RESEND_API_KEY

if (!resendApiKey) {
  console.error("[v0] RESEND_API_KEY no está configurada en las variables de entorno")
  console.error("[v0] Para configurarla, ve a la sección 'Vars' del proyecto en v0")
}

const isValidApiKey = resendApiKey && resendApiKey.startsWith("re_") && resendApiKey.length > 20

if (resendApiKey && !isValidApiKey) {
  console.error("[v0] RESEND_API_KEY tiene un formato inválido")
  console.error("[v0] La API key debe empezar con 're_' y tener más de 20 caracteres")
  console.error("[v0] Verifica que hayas copiado la API key completa desde https://resend.com/api-keys")
}

const resend = isValidApiKey ? new Resend(resendApiKey) : null

const fromEmail = process.env.RESEND_FROM_EMAIL || "Kyros ERP <onboarding@resend.dev>"

export async function POST(request: NextRequest) {
  try {
    if (!resend || !isValidApiKey) {
      console.error("[v0] Resend no está configurado correctamente")
      console.error("[v0] Pasos para configurar:")
      console.error("[v0] 1. Ve a https://resend.com y crea una cuenta")
      console.error("[v0] 2. Crea una API key en https://resend.com/api-keys")
      console.error("[v0] 3. Agrega la API key en la sección 'Vars' del proyecto en v0 con el nombre: RESEND_API_KEY")
      console.error("[v0] 4. La API key debe empezar con 're_'")

      return NextResponse.json(
        {
          error: "El servicio de correo no está configurado",
          details: !resendApiKey
            ? "La variable RESEND_API_KEY no está definida. Por favor agrégala en la sección 'Vars' del proyecto."
            : "La API key de Resend tiene un formato inválido. Debe empezar con 're_' y tener más de 20 caracteres.",
          instructions: [
            "1. Ve a https://resend.com y crea/inicia sesión en tu cuenta",
            "2. Crea una API key en https://resend.com/api-keys",
            "3. Copia la API key completa (empieza con 're_')",
            "4. Agrégala en la sección 'Vars' del proyecto en v0 con el nombre: RESEND_API_KEY",
          ],
        },
        { status: 503 },
      )
    }

    const { invoiceId, to } = await request.json()

    if (!to) {
      return NextResponse.json({ error: "Email es requerido" }, { status: 400 })
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(to)) {
      return NextResponse.json({ error: "El formato del email no es válido" }, { status: 400 })
    }

    const supabase = await createServerClient()
    const { data: invoice, error: invoiceError } = await supabase
      .from("sales_invoices")
      .select(`
        *,
        customers (
          company_name,
          contact_name
        )
      `)
      .eq("id", invoiceId)
      .single()

    if (invoiceError || !invoice) {
      console.error("[v0] Error loading invoice:", invoiceError)
      return NextResponse.json({ error: "Factura no encontrada" }, { status: 404 })
    }

    console.log("[v0] Sending email to:", to)
    console.log("[v0] Using from email:", fromEmail)

    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: [to],
      subject: `Factura ${invoice.invoice_number} - Kyros ERP`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #333;">Factura ${invoice.invoice_number}</h1>
          <p>Estimado/a ${invoice.customers.company_name || invoice.customers.contact_name},</p>
          <p>Adjuntamos la factura número <strong>${invoice.invoice_number}</strong> por un monto total de <strong>$${invoice.total_amount.toLocaleString("es-CO")} COP</strong>.</p>
          
          <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 5px 0;"><strong>Fecha de emisión:</strong> ${new Date(invoice.invoice_date).toLocaleDateString("es-CO")}</p>
            <p style="margin: 5px 0;"><strong>Fecha de vencimiento:</strong> ${new Date(invoice.due_date).toLocaleDateString("es-CO")}</p>
            <p style="margin: 5px 0;"><strong>Subtotal:</strong> $${invoice.subtotal.toLocaleString("es-CO")} COP</p>
            <p style="margin: 5px 0;"><strong>IVA:</strong> $${invoice.tax_amount.toLocaleString("es-CO")} COP</p>
            <p style="margin: 5px 0;"><strong>Total:</strong> $${invoice.total_amount.toLocaleString("es-CO")} COP</p>
          </div>

          <p>Para consultar o descargar su factura, haga clic en el siguiente enlace:</p>
          <a href="${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/dashboard/sales/invoice/${invoice.id}" 
             style="display: inline-block; background: #0070f3; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0;">
            Ver Factura
          </a>

          <p style="margin-top: 30px; color: #666; font-size: 14px;">
            Si tiene alguna pregunta sobre esta factura, no dude en contactarnos.
          </p>

          <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;" />
          
          <p style="color: #999; font-size: 12px; text-align: center;">
            Este es un correo automático, por favor no responda a este mensaje.<br />
            Kyros ERP - Sistema de Gestión Empresarial
          </p>
        </div>
      `,
    })

    if (error) {
      console.error("[v0] Error sending email with Resend:", error)

      if (
        error.message?.includes("API key") ||
        error.message?.includes("authentication") ||
        error.message?.includes("401")
      ) {
        return NextResponse.json(
          {
            error: "La API key de Resend es inválida o ha expirado",
            details: error.message,
            instructions: [
              "1. Verifica que la API key esté correctamente configurada en la sección 'Vars' de v0",
              "2. Asegúrate de que la API key no haya expirado en https://resend.com/api-keys",
              "3. La API key debe empezar con 're_' y tener acceso para enviar emails",
              "4. Si el error persiste, genera una nueva API key en Resend",
            ],
          },
          { status: 401 },
        )
      }

      if (error.message?.includes("domain") || error.message?.includes("from")) {
        return NextResponse.json(
          {
            error: "El dominio de envío no está verificado",
            details: error.message,
            instructions: [
              "El email 'onboarding@resend.dev' es solo para pruebas",
              "Para producción, debes configurar tu propio dominio en Resend",
              "Visita https://resend.com/domains para agregar y verificar tu dominio",
            ],
          },
          { status: 400 },
        )
      }

      return NextResponse.json(
        {
          error: "Error al enviar el correo",
          details: error.message,
        },
        { status: 500 },
      )
    }

    console.log("[v0] Email sent successfully:", data)
    return NextResponse.json({ success: true, data })
  } catch (error: any) {
    console.error("[v0] Error in send-invoice route:", error)
    return NextResponse.json(
      {
        error: "Error al enviar la factura",
        details: error.message,
      },
      { status: 500 },
    )
  }
}
