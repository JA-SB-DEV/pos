/**
 * Cliente API para comunicación con servicios web de la DIAN
 * Soporta ambiente de pruebas (habilitación) y producción
 */

interface DIANAPIConfig {
  environment: "test" | "production"
  softwareId: string
  softwarePin: string
  certificate?: string
  certificatePassword?: string
}

interface SendDocumentResponse {
  success: boolean
  trackId?: string
  statusCode?: string
  statusDescription?: string
  errorMessages?: string[]
  xmlResponse?: string
}

interface DocumentStatusResponse {
  success: boolean
  isValid?: boolean
  statusCode?: string
  statusDescription?: string
  errorMessages?: string[]
  governmentResponseDescription?: string
}

const DIAN_ENDPOINTS = {
  test: {
    sendDocument: "https://vpfe-hab.dian.gov.co/WcfDianCustomerServices.svc",
    getStatus: "https://vpfe-hab.dian.gov.co/WcfDianCustomerServices.svc",
    getNumberingRange: "https://vpfe-hab.dian.gov.co/WcfDianCustomerServices.svc",
  },
  production: {
    sendDocument: "https://vpfe.dian.gov.co/WcfDianCustomerServices.svc",
    getStatus: "https://vpfe.dian.gov.co/WcfDianCustomerServices.svc",
    getNumberingRange: "https://vpfe.dian.gov.co/WcfDianCustomerServices.svc",
  },
}

/**
 * Crea el cliente API para la DIAN
 */
export function createDIANClient(config: DIANAPIConfig) {
  const endpoints = DIAN_ENDPOINTS[config.environment]

  /**
   * Envía un documento electrónico a la DIAN
   */
  async function sendDocument(xmlContent: string, fileName: string): Promise<SendDocumentResponse> {
    try {
      // Codificar XML en base64
      const xmlBase64 = Buffer.from(xmlContent, "utf-8").toString("base64")

      // Construir envelope SOAP
      const soapEnvelope = buildSendDocumentSOAP(xmlBase64, fileName)

      const response = await fetch(endpoints.sendDocument, {
        method: "POST",
        headers: {
          "Content-Type": "text/xml; charset=utf-8",
          SOAPAction: "http://wcf.dian.colombia/IWcfDianCustomerServices/SendBillSync",
        },
        body: soapEnvelope,
      })

      if (!response.ok) {
        return {
          success: false,
          statusCode: response.status.toString(),
          statusDescription: "Error de comunicación con la DIAN",
          errorMessages: [`HTTP ${response.status}: ${response.statusText}`],
        }
      }

      const xmlResponse = await response.text()
      return parseSOAPResponse(xmlResponse)
    } catch (error: any) {
      return {
        success: false,
        statusCode: "ERROR",
        statusDescription: "Error al enviar documento",
        errorMessages: [error.message],
      }
    }
  }

  /**
   * Consulta el estado de un documento enviado
   */
  async function getDocumentStatus(trackId: string): Promise<DocumentStatusResponse> {
    try {
      const soapEnvelope = buildGetStatusSOAP(trackId)

      const response = await fetch(endpoints.getStatus, {
        method: "POST",
        headers: {
          "Content-Type": "text/xml; charset=utf-8",
          SOAPAction: "http://wcf.dian.colombia/IWcfDianCustomerServices/GetStatus",
        },
        body: soapEnvelope,
      })

      if (!response.ok) {
        return {
          success: false,
          statusCode: response.status.toString(),
          statusDescription: "Error de comunicación con la DIAN",
          errorMessages: [`HTTP ${response.status}: ${response.statusText}`],
        }
      }

      const xmlResponse = await response.text()
      return parseStatusResponse(xmlResponse)
    } catch (error: any) {
      return {
        success: false,
        statusCode: "ERROR",
        statusDescription: "Error al consultar estado",
        errorMessages: [error.message],
      }
    }
  }

  /**
   * Obtiene los rangos de numeración autorizados
   */
  async function getNumberingRange(accountCode: string, softwareCode: string): Promise<any> {
    try {
      const soapEnvelope = buildGetNumberingRangeSOAP(accountCode, accountCode, softwareCode)

      const response = await fetch(endpoints.getNumberingRange, {
        method: "POST",
        headers: {
          "Content-Type": "text/xml; charset=utf-8",
          SOAPAction: "http://wcf.dian.colombia/IWcfDianCustomerServices/GetNumberingRange",
        },
        body: soapEnvelope,
      })

      if (!response.ok) {
        return {
          success: false,
          errorMessages: [`HTTP ${response.status}: ${response.statusText}`],
        }
      }

      const xmlResponse = await response.text()
      return parseNumberingRangeResponse(xmlResponse)
    } catch (error: any) {
      return {
        success: false,
        errorMessages: [error.message],
      }
    }
  }

  return {
    sendDocument,
    getDocumentStatus,
    getNumberingRange,
  }
}

function buildSendDocumentSOAP(xmlBase64: string, fileName: string): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<soap:Envelope xmlns:soap="http://www.w3.org/2003/05/soap-envelope" xmlns:wcf="http://wcf.dian.colombia">
  <soap:Header/>
  <soap:Body>
    <wcf:SendBillSync>
      <wcf:fileName>${fileName}</wcf:fileName>
      <wcf:contentFile>${xmlBase64}</wcf:contentFile>
    </wcf:SendBillSync>
  </soap:Body>
</soap:Envelope>`
}

function buildGetStatusSOAP(trackId: string): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<soap:Envelope xmlns:soap="http://www.w3.org/2003/05/soap-envelope" xmlns:wcf="http://wcf.dian.colombia">
  <soap:Header/>
  <soap:Body>
    <wcf:GetStatus>
      <wcf:trackId>${trackId}</wcf:trackId>
    </wcf:GetStatus>
  </soap:Body>
</soap:Envelope>`
}

function buildGetNumberingRangeSOAP(accountCode: string, accountCodeT: string, softwareCode: string): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<soap:Envelope xmlns:soap="http://www.w3.org/2003/05/soap-envelope" xmlns:wcf="http://wcf.dian.colombia">
  <soap:Header/>
  <soap:Body>
    <wcf:GetNumberingRange>
      <wcf:accountCode>${accountCode}</wcf:accountCode>
      <wcf:accountCodeT>${accountCodeT}</wcf:accountCodeT>
      <wcf:softwareCode>${softwareCode}</wcf:softwareCode>
    </wcf:GetNumberingRange>
  </soap:Body>
</soap:Envelope>`
}

function parseSOAPResponse(xml: string): SendDocumentResponse {
  try {
    // Buscar elementos clave en la respuesta
    const isValidMatch = xml.match(/<b:IsValid>(.*?)<\/b:IsValid>/i)
    const statusCodeMatch = xml.match(/<b:StatusCode>(.*?)<\/b:StatusCode>/i)
    const statusDescMatch = xml.match(/<b:StatusDescription>(.*?)<\/b:StatusDescription>/i)
    const trackIdMatch = xml.match(/<b:XmlDocumentKey>(.*?)<\/b:XmlDocumentKey>/i)

    // Extraer mensajes de error
    const errorMessages: string[] = []
    const errorMatches = xml.matchAll(/<b:ErrorMessage[^>]*>(.*?)<\/b:ErrorMessage>/gi)
    for (const match of errorMatches) {
      if (match[1]) errorMessages.push(match[1])
    }

    const isValid = isValidMatch?.[1]?.toLowerCase() === "true"

    return {
      success: isValid,
      trackId: trackIdMatch?.[1],
      statusCode: statusCodeMatch?.[1],
      statusDescription: statusDescMatch?.[1],
      errorMessages: errorMessages.length > 0 ? errorMessages : undefined,
      xmlResponse: xml,
    }
  } catch (error) {
    return {
      success: false,
      statusCode: "PARSE_ERROR",
      statusDescription: "Error al parsear respuesta de la DIAN",
      errorMessages: ["No se pudo interpretar la respuesta del servidor"],
      xmlResponse: xml,
    }
  }
}

function parseStatusResponse(xml: string): DocumentStatusResponse {
  try {
    const isValidMatch = xml.match(/<b:IsValid>(.*?)<\/b:IsValid>/i)
    const statusCodeMatch = xml.match(/<b:StatusCode>(.*?)<\/b:StatusCode>/i)
    const statusDescMatch = xml.match(/<b:StatusDescription>(.*?)<\/b:StatusDescription>/i)
    const govResponseMatch = xml.match(/<b:GovernmentResponseDescription>(.*?)<\/b:GovernmentResponseDescription>/i)

    const errorMessages: string[] = []
    const errorMatches = xml.matchAll(/<b:ErrorMessage[^>]*>(.*?)<\/b:ErrorMessage>/gi)
    for (const match of errorMatches) {
      if (match[1]) errorMessages.push(match[1])
    }

    return {
      success: true,
      isValid: isValidMatch?.[1]?.toLowerCase() === "true",
      statusCode: statusCodeMatch?.[1],
      statusDescription: statusDescMatch?.[1],
      governmentResponseDescription: govResponseMatch?.[1],
      errorMessages: errorMessages.length > 0 ? errorMessages : undefined,
    }
  } catch (error) {
    return {
      success: false,
      statusCode: "PARSE_ERROR",
      statusDescription: "Error al parsear respuesta de estado",
    }
  }
}

function parseNumberingRangeResponse(xml: string): any {
  try {
    const resolutionMatch = xml.match(/<b:ResolutionNumber>(.*?)<\/b:ResolutionNumber>/i)
    const prefixMatch = xml.match(/<b:Prefix>(.*?)<\/b:Prefix>/i)
    const fromMatch = xml.match(/<b:From>(.*?)<\/b:From>/i)
    const toMatch = xml.match(/<b:To>(.*?)<\/b:To>/i)
    const validFromMatch = xml.match(/<b:ValidDateFrom>(.*?)<\/b:ValidDateFrom>/i)
    const validToMatch = xml.match(/<b:ValidDateTo>(.*?)<\/b:ValidDateTo>/i)
    const technicalKeyMatch = xml.match(/<b:TechnicalKey>(.*?)<\/b:TechnicalKey>/i)

    return {
      success: true,
      resolutionNumber: resolutionMatch?.[1],
      prefix: prefixMatch?.[1],
      from: fromMatch?.[1] ? Number.parseInt(fromMatch[1]) : undefined,
      to: toMatch?.[1] ? Number.parseInt(toMatch[1]) : undefined,
      validFrom: validFromMatch?.[1],
      validTo: validToMatch?.[1],
      technicalKey: technicalKeyMatch?.[1],
    }
  } catch (error) {
    return {
      success: false,
      errorMessages: ["Error al parsear rangos de numeración"],
    }
  }
}
