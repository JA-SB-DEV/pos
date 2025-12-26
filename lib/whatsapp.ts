export interface WhatsAppMessage {
  to: string
  message: string
  type?: "text" | "document"
  url?: string
  filename?: string
  caption?: string
}

export async function sendWhatsAppMessage(params: WhatsAppMessage) {
  try {
    const response = await fetch("/api/whatsapp/send-message", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(params),
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || data.message || "Error al enviar mensaje de WhatsApp")
    }

    return data
  } catch (error: any) {
    console.error("[v0] Error en sendWhatsAppMessage:", error)
    throw error
  }
}

export function formatPhoneForWhatsApp(phone: string): string {
  // Eliminar caracteres especiales excepto números
  let cleaned = phone.replace(/\D/g, "")

  // Si tiene 10 dígitos, agregar código de país de Colombia (57)
  if (cleaned.length === 10) {
    cleaned = "57" + cleaned
  }

  return cleaned
}
