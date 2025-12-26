import { createHash } from "crypto"

interface CUFEParams {
  invoiceNumber: string
  issueDate: string // YYYY-MM-DD
  issueTime: string // HH:mm:ss-05:00
  subtotal: number
  tax01Amount: number // IVA
  tax04Amount: number // INC
  tax03Amount: number // ICA
  total: number
  supplierNit: string
  customerNit: string
  technicalKey: string
  environment: "test" | "production"
}

/**
 * Genera el CUFE (Código Único de Factura Electrónica) según especificaciones DIAN
 * Algoritmo: SHA-384
 */
export function generateCUFE(params: CUFEParams): string {
  const {
    invoiceNumber,
    issueDate,
    issueTime,
    subtotal,
    tax01Amount,
    tax04Amount,
    tax03Amount,
    total,
    supplierNit,
    customerNit,
    technicalKey,
  } = params

  // Formato de valores numéricos: 2 decimales sin separador de miles
  const formatAmount = (amount: number): string => {
    return amount.toFixed(2)
  }

  // Construir la cadena para el CUFE según especificación DIAN
  // NumFac + FecFac + HorFac + ValFac + CodImp1 + ValImp1 + CodImp2 + ValImp2 + CodImp3 + ValImp3 + ValTot + NitOFE + NumAdq + ClTec + TipoAmb
  const cufeString = [
    invoiceNumber,
    issueDate.replace(/-/g, ""),
    issueTime,
    formatAmount(subtotal),
    "01", // Código IVA
    formatAmount(tax01Amount),
    "04", // Código INC
    formatAmount(tax04Amount),
    "03", // Código ICA
    formatAmount(tax03Amount),
    formatAmount(total),
    supplierNit,
    customerNit,
    technicalKey,
    params.environment === "production" ? "1" : "2",
  ].join("")

  // Generar hash SHA-384
  const hash = createHash("sha384")
  hash.update(cufeString)
  return hash.digest("hex")
}

/**
 * Genera el CUDE (Código Único de Documento Electrónico) para notas crédito/débito
 */
export function generateCUDE(params: CUFEParams & { documentType: "credit_note" | "debit_note" }): string {
  // El CUDE usa el mismo algoritmo que el CUFE
  return generateCUFE(params)
}

/**
 * Genera el contenido del código QR según especificaciones DIAN
 */
export function generateQRContent(params: {
  cufe: string
  invoiceNumber: string
  issueDate: string
  total: number
  supplierNit: string
  customerNit: string
}): string {
  const baseUrl = "https://catalogo-vpfe.dian.gov.co/document/searchqr"
  const queryParams = new URLSearchParams({
    documentkey: params.cufe,
  })
  return `${baseUrl}?${queryParams.toString()}`
}

/**
 * Calcula el dígito de verificación para un NIT colombiano
 */
export function calculateDV(nit: string): string {
  const cleanNit = nit.replace(/[^0-9]/g, "")
  const primes = [3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67, 71]

  let sum = 0
  const digits = cleanNit.split("").reverse()

  for (let i = 0; i < digits.length; i++) {
    sum += Number.parseInt(digits[i]) * primes[i]
  }

  const remainder = sum % 11

  if (remainder === 0 || remainder === 1) {
    return remainder.toString()
  }

  return (11 - remainder).toString()
}

/**
 * Valida el formato de un NIT colombiano
 */
export function validateNIT(nit: string, dv: string): boolean {
  const calculatedDV = calculateDV(nit)
  return calculatedDV === dv
}
