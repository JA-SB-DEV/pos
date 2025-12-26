import { type NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@/lib/supabase/server"
import { createDIANClient } from "@/lib/dian/api-client"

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
    const { dian_document_id } = body

    if (!dian_document_id) {
      return NextResponse.json({ error: "ID de documento DIAN requerido" }, { status: 400 })
    }

    // Obtener documento DIAN
    const { data: dianDoc, error: docError } = await supabase
      .from("dian_documents")
      .select("*")
      .eq("id", dian_document_id)
      .single()

    if (docError || !dianDoc) {
      return NextResponse.json({ error: "Documento DIAN no encontrado" }, { status: 404 })
    }

    if (dianDoc.dian_status === "accepted") {
      return NextResponse.json({ error: "El documento ya fue aceptado por la DIAN" }, { status: 400 })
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

    // Crear cliente DIAN
    const dianClient = createDIANClient({
      environment: config.environment,
      softwareId: config.software_id || "",
      softwarePin: config.software_pin || "",
      certificate: config.certificate_file_url,
      certificatePassword: config.certificate_password,
    })

    // Nombre del archivo según especificación DIAN
    const fileName = `${config.nit}${dianDoc.prefix}${dianDoc.number}.xml`

    // Log: Iniciando envío
    await supabase.from("dian_event_log").insert({
      document_id: dianDoc.id,
      event_type: "sending",
      event_data: { fileName, environment: config.environment },
    })

    // Enviar documento a la DIAN
    const response = await dianClient.sendDocument(dianDoc.xml_content || "", fileName)

    // Actualizar documento con respuesta
    const newStatus = response.success ? "accepted" : "rejected"
    const { error: updateError } = await supabase
      .from("dian_documents")
      .update({
        dian_status: newStatus,
        dian_track_id: response.trackId,
        dian_response: response.xmlResponse,
        dian_errors: response.errorMessages ? { messages: response.errorMessages } : null,
        sent_at: new Date().toISOString(),
        accepted_at: response.success ? new Date().toISOString() : null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", dianDoc.id)

    if (updateError) {
      console.error("[v0] Error updating DIAN document:", updateError)
    }

    // Log: Resultado del envío
    await supabase.from("dian_event_log").insert({
      document_id: dianDoc.id,
      event_type: response.success ? "response" : "error",
      event_data: {
        success: response.success,
        trackId: response.trackId,
        statusCode: response.statusCode,
        statusDescription: response.statusDescription,
      },
      error_message: response.errorMessages?.join(", "),
    })

    return NextResponse.json({
      success: response.success,
      trackId: response.trackId,
      statusCode: response.statusCode,
      statusDescription: response.statusDescription,
      errorMessages: response.errorMessages,
    })
  } catch (error: any) {
    console.error("[v0] Error sending to DIAN:", error)
    return NextResponse.json({ error: error.message || "Error interno" }, { status: 500 })
  }
}
