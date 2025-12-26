import { type NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@/lib/supabase/server"
import { createDIANClient } from "@/lib/dian/api-client"

export async function GET(request: NextRequest) {
  try {
    const supabase = await createServerClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const trackId = searchParams.get("trackId")
    const documentId = searchParams.get("documentId")

    if (!trackId && !documentId) {
      return NextResponse.json({ error: "Se requiere trackId o documentId" }, { status: 400 })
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

    let trackIdToCheck = trackId

    // Si solo tenemos documentId, obtener el trackId del documento
    if (!trackIdToCheck && documentId) {
      const { data: doc } = await supabase.from("dian_documents").select("dian_track_id").eq("id", documentId).single()

      if (!doc?.dian_track_id) {
        return NextResponse.json({ error: "El documento no tiene trackId" }, { status: 400 })
      }

      trackIdToCheck = doc.dian_track_id
    }

    // Crear cliente DIAN
    const dianClient = createDIANClient({
      environment: config.environment,
      softwareId: config.software_id || "",
      softwarePin: config.software_pin || "",
    })

    // Consultar estado
    const response = await dianClient.getDocumentStatus(trackIdToCheck!)

    return NextResponse.json({
      success: response.success,
      isValid: response.isValid,
      statusCode: response.statusCode,
      statusDescription: response.statusDescription,
      governmentResponseDescription: response.governmentResponseDescription,
      errorMessages: response.errorMessages,
    })
  } catch (error: any) {
    console.error("[v0] Error checking DIAN status:", error)
    return NextResponse.json({ error: error.message || "Error interno" }, { status: 500 })
  }
}
