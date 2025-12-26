import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { to, message, type = "text", url, filename, caption } = await request.json()

    // Validar variables de entorno
    const apiUrl = process.env.WHATSAPP_API_URL
    const apiKey = process.env.WHATSAPP_API_KEY
    const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID

    if (!apiUrl || !apiKey || !phoneNumberId) {
      console.error("[v0] WhatsApp no está configurado correctamente")
      console.error("[v0] Variables necesarias:")
      console.error("[v0] - WHATSAPP_API_URL: URL de la API de WhatsApp")
      console.error("[v0] - WHATSAPP_API_KEY: Token de acceso de Meta/WhatsApp")
      console.error("[v0] - WHATSAPP_PHONE_NUMBER_ID: ID del número de teléfono de WhatsApp Business")

      return NextResponse.json(
        {
          success: false,
          error: "WhatsApp no está configurado. Por favor contacta al administrador del sistema.",
          details: "Las credenciales de WhatsApp Business API no están configuradas en el servidor.",
        },
        { status: 503 },
      )
    }

    if (!to) {
      return NextResponse.json(
        {
          success: false,
          error: "Número de teléfono requerido",
          message: "Por favor ingresa un número de teléfono válido",
        },
        { status: 400 },
      )
    }

    // Limpiar y validar número
    const cleanedPhone = to.replace(/\D/g, "")
    if (cleanedPhone.length < 10 || cleanedPhone.length > 15) {
      return NextResponse.json(
        {
          success: false,
          error: "Número de teléfono inválido",
          message: "El número debe tener entre 10 y 15 dígitos",
        },
        { status: 400 },
      )
    }

    // Formatear número (agregar código de país de Colombia si no lo tiene)
    let formattedTo = cleanedPhone
    if (formattedTo.length === 10 && !formattedTo.startsWith("57")) {
      formattedTo = "57" + formattedTo
    }

    console.log("[v0] Enviando mensaje de WhatsApp a:", formattedTo)

    // Preparar el cuerpo del mensaje según el tipo
    const messageBody: any = {
      messaging_product: "whatsapp",
      to: formattedTo,
    }

    if (type === "text") {
      messageBody.type = "text"
      messageBody.text = { body: message }
    } else if (type === "document") {
      messageBody.type = "document"
      messageBody.document = {
        link: url,
        filename: filename || "documento.pdf",
        caption: caption || "",
      }
    }

    // Enviar mensaje usando la API de WhatsApp Business (Meta Cloud API)
    const response = await fetch(`${apiUrl}/${phoneNumberId}/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(messageBody),
    })

    const data = await response.json()

    if (!response.ok) {
      console.error("[v0] Error de WhatsApp API:", data)
      
      let errorMessage = "Error al enviar mensaje de WhatsApp"
      if (data.error?.message) {
        errorMessage = data.error.message
      } else if (data.error?.error_data?.details) {
        errorMessage = data.error.error_data.details
      }

      return NextResponse.json(
        {
          success: false,
          error: errorMessage,
          details: data,
        },
        { status: response.status },
      )
    }

    console.log("[v0] Mensaje de WhatsApp enviado exitosamente:", data)

    return NextResponse.json({
      success: true,
      messageId: data.messages?.[0]?.id,
      data,
    })
  } catch (error: any) {
    console.error("[v0] Error enviando mensaje de WhatsApp:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Error al enviar el mensaje. Por favor intenta de nuevo.",
        details: error.message,
      },
      { status: 500 },
    )
  }
}
