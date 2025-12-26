"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Printer, Download, FileText, Receipt, FileSpreadsheet } from "lucide-react"
import { printInvoice, printInvoiceToPDF, type PrintOptions } from "@/lib/print-invoice"
import { toast } from "sonner"

interface InvoiceTemplateSelectorProps {
  invoiceNumber: string
}

export function InvoiceTemplateSelector({ invoiceNumber }: InvoiceTemplateSelectorProps) {
  const [selectedFormat, setSelectedFormat] = useState<PrintOptions["format"]>("carta")
  const [isGenerating, setIsGenerating] = useState(false)

  const handlePrint = () => {
    printInvoice()
  }

  const handleDownloadPDF = async () => {
    setIsGenerating(true)
    try {
      await printInvoiceToPDF("invoice-print-area", {
        format: selectedFormat,
        filename: `Factura-${invoiceNumber}.pdf`,
      })
      toast.success("PDF generado exitosamente")
    } catch (error) {
      console.error("Error generating PDF:", error)
      toast.error("Error al generar el PDF")
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="flex items-center gap-2">
      <Select value={selectedFormat} onValueChange={(value) => setSelectedFormat(value as PrintOptions["format"])}>
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="Formato" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="carta">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              <span>Carta (8.5x11")</span>
            </div>
          </SelectItem>
          <SelectItem value="a4">
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="h-4 w-4" />
              <span>A4 (210x297mm)</span>
            </div>
          </SelectItem>
          <SelectItem value="thermal">
            <div className="flex items-center gap-2">
              <Receipt className="h-4 w-4" />
              <span>Ticket Térmico (80mm)</span>
            </div>
          </SelectItem>
        </SelectContent>
      </Select>

      <Button onClick={handlePrint} variant="outline">
        <Printer className="h-4 w-4 mr-2" />
        Imprimir
      </Button>

      <Button onClick={handleDownloadPDF} disabled={isGenerating}>
        <Download className="h-4 w-4 mr-2" />
        {isGenerating ? "Generando..." : "Descargar PDF"}
      </Button>
    </div>
  )
}
