// Tipos para facturación electrónica DIAN Colombia

export interface DIANCompanyConfig {
  id: string
  business_name: string
  trade_name?: string
  nit: string
  dv: string
  tax_regime: "responsable_iva" | "no_responsable_iva" | "gran_contribuyente"
  economic_activity_code?: string
  economic_activity_description?: string
  address: string
  city_code: string
  city_name: string
  department_code: string
  department_name: string
  country_code: string
  postal_code?: string
  phone?: string
  email: string
  software_id?: string
  software_pin?: string
  test_set_id?: string
  environment: "test" | "production"
  certificate_file_url?: string
  certificate_password?: string
  certificate_expiry?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface DIANResolution {
  id: string
  resolution_number: string
  resolution_date: string
  prefix: string
  range_from: number
  range_to: number
  current_number: number
  valid_from: string
  valid_to: string
  technical_key?: string
  document_type: "invoice" | "credit_note" | "debit_note"
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface DIANDocument {
  id: string
  document_type: "invoice" | "credit_note" | "debit_note"
  document_id: string
  prefix: string
  number: number
  cufe?: string
  qr_code?: string
  xml_content?: string
  xml_signed?: string
  dian_response?: string
  dian_status: "pending" | "sent" | "accepted" | "rejected" | "error"
  dian_track_id?: string
  dian_errors?: any
  issue_date: string
  sent_at?: string
  accepted_at?: string
  pdf_url?: string
  xml_url?: string
  created_at: string
}

// Tipos UBL 2.1 para XML
export interface UBLInvoice {
  customizationId: string
  profileId: string
  profileExecutionId: string
  id: string
  uuid: string // CUFE
  issueDate: string
  issueTime: string
  invoiceTypeCode: string
  note?: string
  documentCurrencyCode: string
  lineCountNumeric: number
  invoicePeriod?: {
    startDate: string
    endDate: string
  }
  accountingSupplierParty: UBLParty
  accountingCustomerParty: UBLParty
  paymentMeans?: UBLPaymentMeans[]
  taxTotal: UBLTaxTotal[]
  legalMonetaryTotal: UBLLegalMonetaryTotal
  invoiceLines: UBLInvoiceLine[]
}

export interface UBLParty {
  partyIdentification: {
    id: string
    schemeId: string // NIT, CC, CE, etc.
    schemeName: string
  }
  partyName: string
  physicalLocation?: {
    address: UBLAddress
  }
  partyTaxScheme: {
    registrationName: string
    companyId: string
    taxLevelCode: string
    taxScheme: {
      id: string
      name: string
    }
  }
  contact?: {
    telephone?: string
    electronicMail?: string
  }
}

export interface UBLAddress {
  id?: string
  cityName: string
  postalZone?: string
  countrySubentity: string
  countrySubentityCode: string
  addressLine: string
  country: {
    identificationCode: string
    name: string
  }
}

export interface UBLPaymentMeans {
  id: string
  paymentMeansCode: string
  paymentDueDate?: string
}

export interface UBLTaxTotal {
  taxAmount: number
  taxSubtotal: {
    taxableAmount: number
    taxAmount: number
    taxCategory: {
      percent: number
      taxScheme: {
        id: string
        name: string
      }
    }
  }[]
}

export interface UBLLegalMonetaryTotal {
  lineExtensionAmount: number
  taxExclusiveAmount: number
  taxInclusiveAmount: number
  allowanceTotalAmount?: number
  chargeTotalAmount?: number
  prepaidAmount?: number
  payableAmount: number
}

export interface UBLInvoiceLine {
  id: string
  invoicedQuantity: number
  unitCode: string
  lineExtensionAmount: number
  item: {
    description: string
    standardItemIdentification?: {
      id: string
      schemeId: string
    }
  }
  price: {
    priceAmount: number
    baseQuantity: number
  }
  taxTotal?: UBLTaxTotal
}

// Códigos DIAN
export const DIAN_TAX_CODES = {
  IVA: "01",
  INC: "04",
  ICA: "03",
  RETENCION_RENTA: "05",
  RETENCION_IVA: "06",
  RETENCION_ICA: "07",
} as const

export const DIAN_DOCUMENT_TYPES = {
  INVOICE: "01",
  CREDIT_NOTE: "91",
  DEBIT_NOTE: "92",
} as const

export const DIAN_PAYMENT_MEANS = {
  CASH: "10",
  CREDIT: "20",
  TRANSFER: "42",
  CREDIT_CARD: "48",
  DEBIT_CARD: "49",
} as const

export const DIAN_ID_TYPES = {
  NIT: "31",
  CC: "13",
  CE: "22",
  PASSPORT: "41",
  DIE: "42",
} as const

export const DIAN_TAX_LEVELS = {
  RESPONSABLE_IVA: "O-48",
  NO_RESPONSABLE_IVA: "O-49",
  GRAN_CONTRIBUYENTE: "O-13",
} as const
