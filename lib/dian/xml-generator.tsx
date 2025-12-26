import {
  DIAN_DOCUMENT_TYPES,
  DIAN_ID_TYPES,
  DIAN_PAYMENT_MEANS,
  DIAN_TAX_CODES,
  DIAN_TAX_LEVELS,
  type DIANCompanyConfig,
  type DIANResolution,
} from "./types"
import { generateCUFE, generateQRContent } from "./cufe-generator"

interface InvoiceData {
  id: string
  invoice_number: string
  invoice_date: string
  due_date: string
  currency_code: string
  payment_method?: string
  notes?: string
  subtotal: number
  tax_amount: number
  discount_amount: number
  total_amount: number
  customer: {
    id: string
    customer_type: string
    company_name?: string
    contact_name?: string
    tax_id?: string
    email?: string
    phone?: string
    address?: string
    city?: string
    state?: string
    country?: string
    postal_code?: string
  }
  items: {
    id: string
    product_id?: string
    description: string
    quantity: number
    unit_price: number
    tax_rate: number
    tax_amount: number
    subtotal: number
    total: number
    discount_percent?: number
  }[]
}

interface XMLGenerationResult {
  xml: string
  cufe: string
  qrContent: string
  prefix: string
  number: number
}

/**
 * Genera el XML UBL 2.1 para una factura electrónica según especificaciones DIAN
 */
export function generateInvoiceXML(
  invoice: InvoiceData,
  companyConfig: DIANCompanyConfig,
  resolution: DIANResolution,
): XMLGenerationResult {
  const issueDate = new Date(invoice.invoice_date)
  const issueDateStr = issueDate.toISOString().split("T")[0]
  const issueTimeStr = issueDate.toISOString().split("T")[1].replace("Z", "-05:00")

  const invoiceNumber = resolution.current_number
  const fullInvoiceNumber = `${resolution.prefix}${invoiceNumber}`

  // Calcular impuestos por tipo
  const taxByType = calculateTaxesByType(invoice.items)

  // Generar CUFE
  const cufe = generateCUFE({
    invoiceNumber: fullInvoiceNumber,
    issueDate: issueDateStr,
    issueTime: issueTimeStr,
    subtotal: invoice.subtotal,
    tax01Amount: taxByType.iva,
    tax04Amount: taxByType.inc,
    tax03Amount: taxByType.ica,
    total: invoice.total_amount,
    supplierNit: companyConfig.nit,
    customerNit: invoice.customer.tax_id || "222222222222",
    technicalKey: resolution.technical_key || "",
    environment: companyConfig.environment,
  })

  // Generar contenido QR
  const qrContent = generateQRContent({
    cufe,
    invoiceNumber: fullInvoiceNumber,
    issueDate: issueDateStr,
    total: invoice.total_amount,
    supplierNit: companyConfig.nit,
    customerNit: invoice.customer.tax_id || "222222222222",
  })

  // Construir XML
  const xml = buildXML({
    invoice,
    companyConfig,
    resolution,
    cufe,
    invoiceNumber,
    issueDateStr,
    issueTimeStr,
    taxByType,
  })

  return {
    xml,
    cufe,
    qrContent,
    prefix: resolution.prefix,
    number: invoiceNumber,
  }
}

function calculateTaxesByType(items: InvoiceData["items"]): { iva: number; inc: number; ica: number } {
  let iva = 0
  const inc = 0
  const ica = 0

  items.forEach((item) => {
    // Por defecto, asumimos que tax_rate es IVA
    if (item.tax_rate === 19 || item.tax_rate === 5 || item.tax_rate === 0) {
      iva += item.tax_amount
    }
  })

  return { iva, inc, ica }
}

interface BuildXMLParams {
  invoice: InvoiceData
  companyConfig: DIANCompanyConfig
  resolution: DIANResolution
  cufe: string
  invoiceNumber: number
  issueDateStr: string
  issueTimeStr: string
  taxByType: { iva: number; inc: number; ica: number }
}

function buildXML(params: BuildXMLParams): string {
  const { invoice, companyConfig, resolution, cufe, invoiceNumber, issueDateStr, issueTimeStr, taxByType } = params

  const fullInvoiceNumber = `${resolution.prefix}${invoiceNumber}`

  // Determinar tipo de identificación del cliente
  const customerIdType = invoice.customer.customer_type === "business" ? DIAN_ID_TYPES.NIT : DIAN_ID_TYPES.CC
  const customerTaxLevel =
    invoice.customer.customer_type === "business" ? DIAN_TAX_LEVELS.RESPONSABLE_IVA : DIAN_TAX_LEVELS.NO_RESPONSABLE_IVA

  // Determinar régimen tributario del emisor
  const supplierTaxLevel =
    companyConfig.tax_regime === "responsable_iva"
      ? DIAN_TAX_LEVELS.RESPONSABLE_IVA
      : companyConfig.tax_regime === "gran_contribuyente"
        ? DIAN_TAX_LEVELS.GRAN_CONTRIBUYENTE
        : DIAN_TAX_LEVELS.NO_RESPONSABLE_IVA

  // Método de pago DIAN
  const paymentMeansCode = getPaymentMeansCode(invoice.payment_method)

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"
         xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2"
         xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2"
         xmlns:ext="urn:oasis:names:specification:ubl:schema:xsd:CommonExtensionComponents-2"
         xmlns:sts="dian:gov:co:facturaelectronica:Structures-2-1"
         xmlns:xades="http://uri.etsi.org/01903/v1.3.2#"
         xmlns:xades141="http://uri.etsi.org/01903/v1.4.1#"
         xmlns:ds="http://www.w3.org/2000/09/xmldsig#">
  <ext:UBLExtensions>
    <ext:UBLExtension>
      <ext:ExtensionContent>
        <sts:DianExtensions>
          <sts:InvoiceControl>
            <sts:InvoiceAuthorization>${resolution.resolution_number}</sts:InvoiceAuthorization>
            <sts:AuthorizationPeriod>
              <cbc:StartDate>${resolution.valid_from}</cbc:StartDate>
              <cbc:EndDate>${resolution.valid_to}</cbc:EndDate>
            </sts:AuthorizationPeriod>
            <sts:AuthorizedInvoices>
              <sts:Prefix>${resolution.prefix}</sts:Prefix>
              <sts:From>${resolution.range_from}</sts:From>
              <sts:To>${resolution.range_to}</sts:To>
            </sts:AuthorizedInvoices>
          </sts:InvoiceControl>
          <sts:InvoiceSource>
            <cbc:IdentificationCode listAgencyID="6" listAgencyName="United Nations Economic Commission for Europe" listSchemeURI="urn:oasis:names:specification:ubl:codelist:gc:CountryIdentificationCode-2.1">CO</cbc:IdentificationCode>
          </sts:InvoiceSource>
          <sts:SoftwareProvider>
            <sts:ProviderID schemeAgencyID="195" schemeAgencyName="CO, DIAN (Dirección de Impuestos y Aduanas Nacionales)" schemeID="${DIAN_ID_TYPES.NIT}" schemeName="31">${companyConfig.nit}</sts:ProviderID>
            <sts:SoftwareID schemeAgencyID="195" schemeAgencyName="CO, DIAN (Dirección de Impuestos y Aduanas Nacionales)">${companyConfig.software_id || ""}</sts:SoftwareID>
          </sts:SoftwareProvider>
          <sts:SoftwareSecurityCode schemeAgencyID="195" schemeAgencyName="CO, DIAN (Dirección de Impuestos y Aduanas Nacionales)">${generateSoftwareSecurityCode(companyConfig.software_id || "", companyConfig.software_pin || "", fullInvoiceNumber)}</sts:SoftwareSecurityCode>
          <sts:AuthorizationProvider>
            <sts:AuthorizationProviderID schemeAgencyID="195" schemeAgencyName="CO, DIAN (Dirección de Impuestos y Aduanas Nacionales)" schemeID="4" schemeName="31">800197268</sts:AuthorizationProviderID>
          </sts:AuthorizationProvider>
          <sts:QRCode>${params.invoice.id}</sts:QRCode>
        </sts:DianExtensions>
      </ext:ExtensionContent>
    </ext:UBLExtension>
    <ext:UBLExtension>
      <ext:ExtensionContent/>
    </ext:UBLExtension>
  </ext:UBLExtensions>
  <cbc:UBLVersionID>UBL 2.1</cbc:UBLVersionID>
  <cbc:CustomizationID>${companyConfig.environment === "production" ? "10" : "10"}</cbc:CustomizationID>
  <cbc:ProfileID>DIAN 2.1</cbc:ProfileID>
  <cbc:ProfileExecutionID>${companyConfig.environment === "production" ? "1" : "2"}</cbc:ProfileExecutionID>
  <cbc:ID>${fullInvoiceNumber}</cbc:ID>
  <cbc:UUID schemeID="${companyConfig.environment === "production" ? "1" : "2"}" schemeName="CUFE-SHA384">${cufe}</cbc:UUID>
  <cbc:IssueDate>${issueDateStr}</cbc:IssueDate>
  <cbc:IssueTime>${issueTimeStr}</cbc:IssueTime>
  <cbc:InvoiceTypeCode>${DIAN_DOCUMENT_TYPES.INVOICE}</cbc:InvoiceTypeCode>
  ${invoice.notes ? `<cbc:Note>${escapeXML(invoice.notes)}</cbc:Note>` : ""}
  <cbc:DocumentCurrencyCode>${invoice.currency_code || "COP"}</cbc:DocumentCurrencyCode>
  <cbc:LineCountNumeric>${invoice.items.length}</cbc:LineCountNumeric>
  
  <!-- Supplier (Emisor) -->
  <cac:AccountingSupplierParty>
    <cbc:AdditionalAccountID>1</cbc:AdditionalAccountID>
    <cac:Party>
      <cac:PartyName>
        <cbc:Name>${escapeXML(companyConfig.trade_name || companyConfig.business_name)}</cbc:Name>
      </cac:PartyName>
      <cac:PhysicalLocation>
        <cac:Address>
          <cbc:ID>${companyConfig.city_code}</cbc:ID>
          <cbc:CityName>${escapeXML(companyConfig.city_name)}</cbc:CityName>
          ${companyConfig.postal_code ? `<cbc:PostalZone>${companyConfig.postal_code}</cbc:PostalZone>` : ""}
          <cbc:CountrySubentity>${escapeXML(companyConfig.department_name)}</cbc:CountrySubentity>
          <cbc:CountrySubentityCode>${companyConfig.department_code}</cbc:CountrySubentityCode>
          <cac:AddressLine>
            <cbc:Line>${escapeXML(companyConfig.address)}</cbc:Line>
          </cac:AddressLine>
          <cac:Country>
            <cbc:IdentificationCode>CO</cbc:IdentificationCode>
            <cbc:Name languageID="es">Colombia</cbc:Name>
          </cac:Country>
        </cac:Address>
      </cac:PhysicalLocation>
      <cac:PartyTaxScheme>
        <cbc:RegistrationName>${escapeXML(companyConfig.business_name)}</cbc:RegistrationName>
        <cbc:CompanyID schemeAgencyID="195" schemeAgencyName="CO, DIAN (Dirección de Impuestos y Aduanas Nacionales)" schemeID="${DIAN_ID_TYPES.NIT}" schemeName="31">${companyConfig.nit}</cbc:CompanyID>
        <cbc:TaxLevelCode listName="48">${supplierTaxLevel}</cbc:TaxLevelCode>
        <cac:RegistrationAddress>
          <cbc:ID>${companyConfig.city_code}</cbc:ID>
          <cbc:CityName>${escapeXML(companyConfig.city_name)}</cbc:CityName>
          <cbc:CountrySubentity>${escapeXML(companyConfig.department_name)}</cbc:CountrySubentity>
          <cbc:CountrySubentityCode>${companyConfig.department_code}</cbc:CountrySubentityCode>
          <cac:AddressLine>
            <cbc:Line>${escapeXML(companyConfig.address)}</cbc:Line>
          </cac:AddressLine>
          <cac:Country>
            <cbc:IdentificationCode>CO</cbc:IdentificationCode>
            <cbc:Name languageID="es">Colombia</cbc:Name>
          </cac:Country>
        </cac:RegistrationAddress>
        <cac:TaxScheme>
          <cbc:ID>${DIAN_TAX_CODES.IVA}</cbc:ID>
          <cbc:Name>IVA</cbc:Name>
        </cac:TaxScheme>
      </cac:PartyTaxScheme>
      <cac:PartyLegalEntity>
        <cbc:RegistrationName>${escapeXML(companyConfig.business_name)}</cbc:RegistrationName>
        <cbc:CompanyID schemeAgencyID="195" schemeAgencyName="CO, DIAN (Dirección de Impuestos y Aduanas Nacionales)" schemeID="${DIAN_ID_TYPES.NIT}" schemeName="31">${companyConfig.nit}</cbc:CompanyID>
        <cac:CorporateRegistrationScheme>
          <cbc:ID>${resolution.prefix}</cbc:ID>
        </cac:CorporateRegistrationScheme>
      </cac:PartyLegalEntity>
      <cac:Contact>
        ${companyConfig.phone ? `<cbc:Telephone>${companyConfig.phone}</cbc:Telephone>` : ""}
        <cbc:ElectronicMail>${companyConfig.email}</cbc:ElectronicMail>
      </cac:Contact>
    </cac:Party>
  </cac:AccountingSupplierParty>
  
  <!-- Customer (Adquirente) -->
  <cac:AccountingCustomerParty>
    <cbc:AdditionalAccountID>${invoice.customer.customer_type === "business" ? "1" : "2"}</cbc:AdditionalAccountID>
    <cac:Party>
      <cac:PartyName>
        <cbc:Name>${escapeXML(invoice.customer.company_name || invoice.customer.contact_name || "Consumidor Final")}</cbc:Name>
      </cac:PartyName>
      <cac:PhysicalLocation>
        <cac:Address>
          <cbc:ID>${invoice.customer.postal_code || "11001"}</cbc:ID>
          <cbc:CityName>${escapeXML(invoice.customer.city || "Bogotá")}</cbc:CityName>
          <cbc:CountrySubentity>${escapeXML(invoice.customer.state || "Bogotá D.C.")}</cbc:CountrySubentity>
          <cbc:CountrySubentityCode>11</cbc:CountrySubentityCode>
          <cac:AddressLine>
            <cbc:Line>${escapeXML(invoice.customer.address || "Sin dirección")}</cbc:Line>
          </cac:AddressLine>
          <cac:Country>
            <cbc:IdentificationCode>CO</cbc:IdentificationCode>
            <cbc:Name languageID="es">Colombia</cbc:Name>
          </cac:Country>
        </cac:Address>
      </cac:PhysicalLocation>
      <cac:PartyTaxScheme>
        <cbc:RegistrationName>${escapeXML(invoice.customer.company_name || invoice.customer.contact_name || "Consumidor Final")}</cbc:RegistrationName>
        <cbc:CompanyID schemeAgencyID="195" schemeAgencyName="CO, DIAN (Dirección de Impuestos y Aduanas Nacionales)" schemeID="${customerIdType}" schemeName="31">${invoice.customer.tax_id || "222222222222"}</cbc:CompanyID>
        <cbc:TaxLevelCode listName="48">${customerTaxLevel}</cbc:TaxLevelCode>
        <cac:TaxScheme>
          <cbc:ID>${DIAN_TAX_CODES.IVA}</cbc:ID>
          <cbc:Name>IVA</cbc:Name>
        </cac:TaxScheme>
      </cac:PartyTaxScheme>
      <cac:PartyLegalEntity>
        <cbc:RegistrationName>${escapeXML(invoice.customer.company_name || invoice.customer.contact_name || "Consumidor Final")}</cbc:RegistrationName>
        <cbc:CompanyID schemeAgencyID="195" schemeAgencyName="CO, DIAN (Dirección de Impuestos y Aduanas Nacionales)" schemeID="${customerIdType}" schemeName="31">${invoice.customer.tax_id || "222222222222"}</cbc:CompanyID>
      </cac:PartyLegalEntity>
      <cac:Contact>
        ${invoice.customer.phone ? `<cbc:Telephone>${invoice.customer.phone}</cbc:Telephone>` : ""}
        ${invoice.customer.email ? `<cbc:ElectronicMail>${invoice.customer.email}</cbc:ElectronicMail>` : ""}
      </cac:Contact>
    </cac:Party>
  </cac:AccountingCustomerParty>
  
  <!-- Payment Means -->
  <cac:PaymentMeans>
    <cbc:ID>1</cbc:ID>
    <cbc:PaymentMeansCode>${paymentMeansCode}</cbc:PaymentMeansCode>
    <cbc:PaymentDueDate>${invoice.due_date}</cbc:PaymentDueDate>
  </cac:PaymentMeans>
  
  <!-- Tax Total -->
  <cac:TaxTotal>
    <cbc:TaxAmount currencyID="${invoice.currency_code || "COP"}">${formatAmount(invoice.tax_amount)}</cbc:TaxAmount>
    ${generateTaxSubtotals(invoice.items, invoice.currency_code || "COP")}
  </cac:TaxTotal>
  
  <!-- Legal Monetary Total -->
  <cac:LegalMonetaryTotal>
    <cbc:LineExtensionAmount currencyID="${invoice.currency_code || "COP"}">${formatAmount(invoice.subtotal)}</cbc:LineExtensionAmount>
    <cbc:TaxExclusiveAmount currencyID="${invoice.currency_code || "COP"}">${formatAmount(invoice.subtotal)}</cbc:TaxExclusiveAmount>
    <cbc:TaxInclusiveAmount currencyID="${invoice.currency_code || "COP"}">${formatAmount(invoice.total_amount)}</cbc:TaxInclusiveAmount>
    ${invoice.discount_amount > 0 ? `<cbc:AllowanceTotalAmount currencyID="${invoice.currency_code || "COP"}">${formatAmount(invoice.discount_amount)}</cbc:AllowanceTotalAmount>` : ""}
    <cbc:PayableAmount currencyID="${invoice.currency_code || "COP"}">${formatAmount(invoice.total_amount)}</cbc:PayableAmount>
  </cac:LegalMonetaryTotal>
  
  <!-- Invoice Lines -->
  ${invoice.items.map((item, index) => generateInvoiceLine(item, index + 1, invoice.currency_code || "COP")).join("\n  ")}
</Invoice>`

  return xml
}

function generateTaxSubtotals(items: InvoiceData["items"], currencyCode: string): string {
  // Agrupar por tasa de impuesto
  const taxGroups: { [key: number]: { taxableAmount: number; taxAmount: number } } = {}

  items.forEach((item) => {
    const rate = item.tax_rate || 0
    if (!taxGroups[rate]) {
      taxGroups[rate] = { taxableAmount: 0, taxAmount: 0 }
    }
    taxGroups[rate].taxableAmount += item.subtotal
    taxGroups[rate].taxAmount += item.tax_amount
  })

  return Object.entries(taxGroups)
    .map(
      ([rate, amounts]) => `
    <cac:TaxSubtotal>
      <cbc:TaxableAmount currencyID="${currencyCode}">${formatAmount(amounts.taxableAmount)}</cbc:TaxableAmount>
      <cbc:TaxAmount currencyID="${currencyCode}">${formatAmount(amounts.taxAmount)}</cbc:TaxAmount>
      <cac:TaxCategory>
        <cbc:Percent>${rate}</cbc:Percent>
        <cac:TaxScheme>
          <cbc:ID>${DIAN_TAX_CODES.IVA}</cbc:ID>
          <cbc:Name>IVA</cbc:Name>
        </cac:TaxScheme>
      </cac:TaxCategory>
    </cac:TaxSubtotal>`,
    )
    .join("")
}

function generateInvoiceLine(item: InvoiceData["items"][0], lineNumber: number, currencyCode: string): string {
  return `<cac:InvoiceLine>
    <cbc:ID>${lineNumber}</cbc:ID>
    <cbc:InvoicedQuantity unitCode="EA">${item.quantity}</cbc:InvoicedQuantity>
    <cbc:LineExtensionAmount currencyID="${currencyCode}">${formatAmount(item.subtotal)}</cbc:LineExtensionAmount>
    <cac:TaxTotal>
      <cbc:TaxAmount currencyID="${currencyCode}">${formatAmount(item.tax_amount)}</cbc:TaxAmount>
      <cac:TaxSubtotal>
        <cbc:TaxableAmount currencyID="${currencyCode}">${formatAmount(item.subtotal)}</cbc:TaxableAmount>
        <cbc:TaxAmount currencyID="${currencyCode}">${formatAmount(item.tax_amount)}</cbc:TaxAmount>
        <cac:TaxCategory>
          <cbc:Percent>${item.tax_rate || 0}</cbc:Percent>
          <cac:TaxScheme>
            <cbc:ID>${DIAN_TAX_CODES.IVA}</cbc:ID>
            <cbc:Name>IVA</cbc:Name>
          </cac:TaxScheme>
        </cac:TaxCategory>
      </cac:TaxSubtotal>
    </cac:TaxTotal>
    <cac:Item>
      <cbc:Description>${escapeXML(item.description)}</cbc:Description>
      ${
        item.product_id
          ? `<cac:StandardItemIdentification>
        <cbc:ID schemeID="999">${item.product_id}</cbc:ID>
      </cac:StandardItemIdentification>`
          : ""
      }
    </cac:Item>
    <cac:Price>
      <cbc:PriceAmount currencyID="${currencyCode}">${formatAmount(item.unit_price)}</cbc:PriceAmount>
      <cbc:BaseQuantity unitCode="EA">1</cbc:BaseQuantity>
    </cac:Price>
  </cac:InvoiceLine>`
}

function getPaymentMeansCode(paymentMethod?: string): string {
  switch (paymentMethod?.toLowerCase()) {
    case "cash":
    case "efectivo":
      return DIAN_PAYMENT_MEANS.CASH
    case "transfer":
    case "transferencia":
      return DIAN_PAYMENT_MEANS.TRANSFER
    case "credit_card":
    case "tarjeta_credito":
      return DIAN_PAYMENT_MEANS.CREDIT_CARD
    case "debit_card":
    case "tarjeta_debito":
      return DIAN_PAYMENT_MEANS.DEBIT_CARD
    default:
      return DIAN_PAYMENT_MEANS.CREDIT // Crédito por defecto
  }
}

function generateSoftwareSecurityCode(softwareId: string, pin: string, invoiceNumber: string): string {
  // El código de seguridad del software es SHA-384(SoftwareID + PIN + NroFactura)
  const crypto = require("crypto")
  const hash = crypto.createHash("sha384")
  hash.update(softwareId + pin + invoiceNumber)
  return hash.digest("hex")
}

function formatAmount(amount: number): string {
  return amount.toFixed(2)
}

function escapeXML(str: string): string {
  if (!str) return ""
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
}

/**
 * Genera XML para Nota Crédito
 */
export function generateCreditNoteXML(
  creditNote: any,
  invoice: InvoiceData,
  companyConfig: DIANCompanyConfig,
  resolution: DIANResolution,
): XMLGenerationResult {
  // Similar a generateInvoiceXML pero con CreditNote como elemento raíz
  // y referencia a la factura original
  const result = generateInvoiceXML(invoice, companyConfig, resolution)

  // Modificar el XML para que sea una nota crédito
  let xml = result.xml
    .replace("<Invoice", "<CreditNote")
    .replace("</Invoice>", "</CreditNote>")
    .replace(
      "<cbc:InvoiceTypeCode>01</cbc:InvoiceTypeCode>",
      `<cbc:CreditNoteTypeCode>${DIAN_DOCUMENT_TYPES.CREDIT_NOTE}</cbc:CreditNoteTypeCode>`,
    )
    .replace("CUFE-SHA384", "CUDE-SHA384")

  // Agregar referencia a la factura original después del IssueTime
  const billingReference = `
  <cac:BillingReference>
    <cac:InvoiceDocumentReference>
      <cbc:ID>${invoice.invoice_number}</cbc:ID>
      <cbc:UUID schemeName="CUFE-SHA384">${creditNote.original_cufe || ""}</cbc:UUID>
      <cbc:IssueDate>${invoice.invoice_date}</cbc:IssueDate>
    </cac:InvoiceDocumentReference>
  </cac:BillingReference>`

  xml = xml.replace("</cbc:IssueTime>", `</cbc:IssueTime>${billingReference}`)

  return {
    ...result,
    xml,
  }
}
