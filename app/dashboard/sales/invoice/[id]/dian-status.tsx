"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, Send, CheckCircle, XCircle, Clock, RefreshCw, FileText, QrCode, Download } from "lucide-react"
import { toast } from "sonner"

interface DIANStatusProps {
  invoiceId: string
  dianDocument?: {
    id: string
    prefix: string
    number: number
    cufe: string
    qr_code: string
    dian_status: string
    dian_track_id?: string
    dian_errors?: any
    sent_at?: string
    accepted_at?: string
    xml_content?: string
  } | null
  onStatusChange?: () => void
}

export function DIANStatus({ invoiceId, dianDocument, onStatusChange }: DIANStatusProps) {
  const [generating, setGenerating] = useState(false)
  const [sending, setSending] = useState(false)
  const [checkingStatus, setCheckingStatus] = useState(false)

  async function handleGenerateXML() {
    setGenerating(true)
    try {
      const response = await fetch("/api/dian/generate-xml", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          document_type: "invoice",
          document_id: invoiceId,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Error al generar XML")
      }

      toast.success(`XML generado: ${data.full_number}`)
      onStatusChange?.()
    } catch (error: any) {
      toast.error(error.message || "Error al generar XML")
    } finally {
      setGenerating(false)
    }
  }

  async function handleSendToDIAN() {
    if (!dianDocument) return
    setSending(true)
    try {
      const response = await fetch("/api/dian/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dian_document_id: dianDocument.id,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Error al enviar a DIAN")
      }

      if (data.success) {
        toast.success("Documento aceptado por la DIAN")
      } else {
        toast.error(`Documento rechazado: ${data.errorMessages?.join(", ") || data.statusDescription}`)
      }

      onStatusChange?.()
    } catch (error: any) {
      toast.error(error.message || "Error al enviar a DIAN")
    } finally {
      setSending(false)
    }
  }

  async function handleCheckStatus() {
    if (!dianDocument?.dian_track_id) return
    setCheckingStatus(true)
    try {
      const response = await fetch(`/api/dian/status?documentId=${dianDocument.id}`)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Error al consultar estado")
      }

      if (data.isValid) {
        toast.success("Documento válido ante la DIAN")
      } else {
        toast.info(`Estado: ${data.statusDescription}`)
      }
    } catch (error: any) {
      toast.error(error.message || "Error al consultar estado")
    } finally {
      setCheckingStatus(false)
    }
  }

  function handleDownloadXML() {
    if (!dianDocument?.xml_content) return
    const blob = new Blob([dianDocument.xml_content], { type: "application/xml" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${dianDocument.prefix}${dianDocument.number}.xml`
    a.click()
    URL.revokeObjectURL(url)
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "accepted":
        return (
          <Badge className="bg-green-100 text-green-800 gap-1">
            <CheckCircle className="h-3 w-3" />
            Aceptado
          </Badge>
        )
      case "rejected":
        return (
          <Badge variant="destructive" className="gap-1">
            <XCircle className="h-3 w-3" />
            Rechazado
          </Badge>
        )
      case "sent":
        return (
          <Badge variant="secondary" className="gap-1">
            <Clock className="h-3 w-3" />
            Enviado
          </Badge>
        )
      case "error":
        return (
          <Badge variant="destructive" className="gap-1">
            <XCircle className="h-3 w-3" />
            Error
          </Badge>
        )
      default:
        return (
          <Badge variant="outline" className="gap-1">
            <Clock className="h-3 w-3" />
            Pendiente
          </Badge>
        )
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Facturación Electrónica DIAN
            </CardTitle>
            <CardDescription>Estado del documento electrónico ante la DIAN</CardDescription>
          </div>
          {dianDocument && getStatusBadge(dianDocument.dian_status)}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {!dianDocument ? (
          <div className="text-center py-6">
            <FileText className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
            <p className="text-muted-foreground mb-4">Esta factura no tiene documento electrónico generado</p>
            <Button onClick={handleGenerateXML} disabled={generating}>
              {generating ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Generando...
                </>
              ) : (
                <>
                  <FileText className="h-4 w-4 mr-2" />
                  Generar Factura Electrónica
                </>
              )}
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Info del documento */}
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Número Electrónico</p>
                <p className="font-mono font-medium">
                  {dianDocument.prefix}
                  {dianDocument.number}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">CUFE</p>
                <p className="font-mono text-xs break-all">{dianDocument.cufe?.substring(0, 32)}...</p>
              </div>
            </div>

            {/* Errores si los hay */}
            {dianDocument.dian_errors?.messages && dianDocument.dian_errors.messages.length > 0 && (
              <Alert variant="destructive">
                <AlertDescription>
                  <strong>Errores DIAN:</strong>
                  <ul className="list-disc list-inside mt-1">
                    {dianDocument.dian_errors.messages.map((msg: string, i: number) => (
                      <li key={i}>{msg}</li>
                    ))}
                  </ul>
                </AlertDescription>
              </Alert>
            )}

            {/* Acciones */}
            <div className="flex flex-wrap gap-2">
              {dianDocument.dian_status === "pending" && (
                <Button onClick={handleSendToDIAN} disabled={sending}>
                  {sending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Enviando...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      Enviar a DIAN
                    </>
                  )}
                </Button>
              )}

              {dianDocument.dian_track_id && (
                <Button variant="outline" onClick={handleCheckStatus} disabled={checkingStatus}>
                  {checkingStatus ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <RefreshCw className="h-4 w-4 mr-2" />
                  )}
                  Consultar Estado
                </Button>
              )}

              <Button variant="outline" onClick={handleDownloadXML}>
                <Download className="h-4 w-4 mr-2" />
                Descargar XML
              </Button>

              {dianDocument.qr_code && (
                <Button variant="outline">
                  <QrCode className="h-4 w-4 mr-2" />
                  Ver QR
                </Button>
              )}
            </div>

            {/* Timestamps */}
            {(dianDocument.sent_at || dianDocument.accepted_at) && (
              <div className="text-xs text-muted-foreground border-t pt-3 mt-3">
                {dianDocument.sent_at && <p>Enviado: {new Date(dianDocument.sent_at).toLocaleString("es-CO")}</p>}
                {dianDocument.accepted_at && (
                  <p>Aceptado: {new Date(dianDocument.accepted_at).toLocaleString("es-CO")}</p>
                )}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
