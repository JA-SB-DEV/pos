"use client"

import { Button } from "@/components/ui/button"
import { Download, Mail, Printer } from "lucide-react"
import { useAsync } from "@/hooks/use-async"

export function InvoiceActions({ invoiceId }: { invoiceId: string }) {
  const { loading, execute } = useAsync({
    successMessage: "PDF generado exitosamente",
  })

  const handleDownloadPDF = async () => {
    await execute(async () => {
      const response = await fetch(`/api/invoices/${invoiceId}/pdf`)
      const data = await response.json()
      window.open(data.url, "_blank")
    })
  }

  const handleSendEmail = async () => {
    await execute(async () => {
      await fetch(`/api/invoices/${invoiceId}/send-email`, {
        method: "POST",
      })
    })
  }

  return (
    <div className="flex gap-2">
      <Button variant="outline" size="sm" onClick={handleDownloadPDF} disabled={loading}>
        <Download className="mr-2 h-4 w-4" />
        Descargar PDF
      </Button>
      <Button variant="outline" size="sm" onClick={handleSendEmail} disabled={loading}>
        <Mail className="mr-2 h-4 w-4" />
        Enviar por Email
      </Button>
      <Button variant="outline" size="sm" onClick={() => window.print()}>
        <Printer className="mr-2 h-4 w-4" />
        Imprimir
      </Button>
    </div>
  )
}
