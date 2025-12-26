interface InvoiceItem {
  products: {
    name: string
    product_code: string
  }
  description: string
  quantity: number
  unit_price: number
  tax_rate: number
  subtotal: number
}

interface Customer {
  company_name: string
  contact_name: string
  email: string
  phone: string
  tax_id: string
}

interface InvoiceThermalTemplateProps {
  invoiceNumber: string
  invoiceDate: string
  customer: Customer
  items: InvoiceItem[]
  subtotal: number
  taxAmount: number
  totalAmount: number
  companyName?: string
  companyTaxId?: string
  companyPhone?: string
}

export function InvoiceThermalTemplate({
  invoiceNumber,
  invoiceDate,
  customer,
  items,
  subtotal,
  taxAmount,
  totalAmount,
  companyName = "Kyros ERP",
  companyTaxId = "NIT: 123456789-0",
  companyPhone = "+57 300 123 4567",
}: InvoiceThermalTemplateProps) {
  return (
    <div className="w-[80mm] mx-auto bg-white p-2 text-xs font-mono">
      {/* Encabezado */}
      <div className="text-center mb-2">
        <h2 className="text-sm font-bold">{companyName}</h2>
        <p className="text-[10px]">{companyTaxId}</p>
        <p className="text-[10px]">{companyPhone}</p>
      </div>

      <div className="border-t border-dashed border-gray-400 my-2" />

      {/* Información de factura */}
      <div className="mb-2">
        <p className="font-bold">FACTURA: {invoiceNumber}</p>
        <p>Fecha: {new Date(invoiceDate).toLocaleDateString("es-CO")}</p>
      </div>

      <div className="border-t border-dashed border-gray-400 my-2" />

      {/* Cliente */}
      <div className="mb-2">
        <p className="font-bold">CLIENTE:</p>
        <p>{customer.company_name || customer.contact_name}</p>
        <p>NIT: {customer.tax_id || "N/A"}</p>
        <p>{customer.phone}</p>
      </div>

      <div className="border-t border-dashed border-gray-400 my-2" />

      {/* Items */}
      <div className="mb-2">
        {items.map((item, index) => (
          <div key={index} className="mb-2">
            <p className="font-bold">{item.products.name}</p>
            <div className="flex justify-between">
              <span>
                {item.quantity} x ${item.unit_price.toLocaleString()}
              </span>
              <span>${item.subtotal.toLocaleString()}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-dashed border-gray-400 my-2" />

      {/* Totales */}
      <div className="mb-2">
        <div className="flex justify-between">
          <span>Subtotal:</span>
          <span>${subtotal.toLocaleString()}</span>
        </div>
        <div className="flex justify-between">
          <span>IVA (19%):</span>
          <span>${taxAmount.toLocaleString()}</span>
        </div>
        <div className="flex justify-between font-bold text-sm border-t border-dashed border-gray-400 pt-1 mt-1">
          <span>TOTAL:</span>
          <span>${totalAmount.toLocaleString()} COP</span>
        </div>
      </div>

      <div className="border-t border-dashed border-gray-400 my-2" />

      {/* Pie de página */}
      <div className="text-center text-[10px]">
        <p>Gracias por su compra</p>
        <p>Sistema: Kyros ERP</p>
      </div>
    </div>
  )
}
