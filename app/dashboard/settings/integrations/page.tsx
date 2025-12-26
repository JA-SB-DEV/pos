"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { CheckCircle2, XCircle, Mail, ExternalLink, Copy, Check } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function IntegrationsPage() {
  const { toast } = useToast()
  const [testEmail, setTestEmail] = useState("")
  const [isTesting, setIsTesting] = useState(false)
  const [copied, setCopied] = useState(false)

  const resendConfigured = process.env.NEXT_PUBLIC_RESEND_CONFIGURED === "true"
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "No configurado"
  const fromEmail = "Kyros ERP <onboarding@resend.dev>" // Mostrar el configurado

  const handleTestEmail = async () => {
    if (!testEmail) {
      toast({
        title: "Error",
        description: "Por favor ingresa un email para probar",
        variant: "destructive",
      })
      return
    }

    setIsTesting(true)
    try {
      const response = await fetch("/api/send-invoice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: testEmail,
          test: true,
        }),
      })

      const data = await response.json()

      if (response.ok) {
        toast({
          title: "Email enviado",
          description: `Email de prueba enviado exitosamente a ${testEmail}`,
        })
      } else {
        toast({
          title: "Error al enviar email",
          description: data.details || data.error,
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo enviar el email de prueba",
        variant: "destructive",
      })
    } finally {
      setIsTesting(false)
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    toast({
      title: "Copiado",
      description: "Variable copiada al portapapeles",
    })
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Integraciones</h1>
        <p className="text-muted-foreground">Configura y gestiona las integraciones externas de Kyros ERP</p>
      </div>

      {/* Resend Email Integration */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Mail className="h-6 w-6 text-primary" />
              </div>
              <div>
                <CardTitle>Resend - Envío de Emails</CardTitle>
                <CardDescription>Configuración del servicio de correo electrónico</CardDescription>
              </div>
            </div>
            {resendConfigured ? (
              <Badge variant="default" className="gap-1">
                <CheckCircle2 className="h-3 w-3" />
                Configurado
              </Badge>
            ) : (
              <Badge variant="destructive" className="gap-1">
                <XCircle className="h-3 w-3" />
                No configurado
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Estado actual */}
          <div className="grid gap-4">
            <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
              <div>
                <p className="text-sm font-medium">API Key</p>
                <p className="text-xs text-muted-foreground">RESEND_API_KEY</p>
              </div>
              <Badge variant={resendConfigured ? "default" : "secondary"}>
                {resendConfigured ? "Configurada" : "No configurada"}
              </Badge>
            </div>

            <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
              <div>
                <p className="text-sm font-medium">Email remitente</p>
                <p className="text-xs text-muted-foreground">{fromEmail}</p>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
              <div>
                <p className="text-sm font-medium">URL del sitio</p>
                <p className="text-xs text-muted-foreground">{siteUrl}</p>
              </div>
            </div>
          </div>

          {/* Instrucciones */}
          <div className="space-y-4 pt-4 border-t">
            <h3 className="font-semibold text-lg">Cómo configurar Resend</h3>

            <div className="space-y-3">
              <div className="flex gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium">
                  1
                </div>
                <div className="flex-1">
                  <p className="font-medium">Crea una cuenta en Resend</p>
                  <p className="text-sm text-muted-foreground">
                    Ve a{" "}
                    <a
                      href="https://resend.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline inline-flex items-center gap-1"
                    >
                      resend.com
                      <ExternalLink className="h-3 w-3" />
                    </a>{" "}
                    y regístrate gratuitamente
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium">
                  2
                </div>
                <div className="flex-1">
                  <p className="font-medium">Genera una API Key</p>
                  <p className="text-sm text-muted-foreground">
                    En el dashboard de Resend, ve a{" "}
                    <a
                      href="https://resend.com/api-keys"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline inline-flex items-center gap-1"
                    >
                      API Keys
                      <ExternalLink className="h-3 w-3" />
                    </a>{" "}
                    y crea una nueva API key con permisos de envío
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium">
                  3
                </div>
                <div className="flex-1">
                  <p className="font-medium">Configura las variables de entorno</p>
                  <p className="text-sm text-muted-foreground mb-2">
                    En la sección <strong>"Vars"</strong> del sidebar izquierdo en v0, agrega estas variables:
                  </p>
                  <div className="space-y-2 ml-4">
                    <div className="flex items-center gap-2 p-2 rounded bg-muted font-mono text-xs">
                      <code className="flex-1">RESEND_API_KEY=re_tu_api_key_aqui</code>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-6 w-6 p-0"
                        onClick={() => copyToClipboard("RESEND_API_KEY")}
                      >
                        {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                      </Button>
                    </div>
                    <div className="flex items-center gap-2 p-2 rounded bg-muted font-mono text-xs">
                      <code className="flex-1">NEXT_PUBLIC_SITE_URL=https://tu-dominio.com</code>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-6 w-6 p-0"
                        onClick={() => copyToClipboard("NEXT_PUBLIC_SITE_URL")}
                      >
                        {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                      </Button>
                    </div>
                    <div className="flex items-center gap-2 p-2 rounded bg-muted font-mono text-xs">
                      <code className="flex-1">RESEND_FROM_EMAIL=Tu Empresa &lt;noreply@tudominio.com&gt;</code>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-6 w-6 p-0"
                        onClick={() => copyToClipboard("RESEND_FROM_EMAIL")}
                      >
                        {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium">
                  4
                </div>
                <div className="flex-1">
                  <p className="font-medium">Verifica tu dominio (Opcional para producción)</p>
                  <p className="text-sm text-muted-foreground">
                    Para enviar desde tu propio dominio, verifica tu dominio en{" "}
                    <a
                      href="https://resend.com/domains"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline inline-flex items-center gap-1"
                    >
                      Resend Domains
                      <ExternalLink className="h-3 w-3" />
                    </a>{" "}
                    agregando los registros DNS requeridos
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Test de email */}
          <div className="space-y-4 pt-4 border-t">
            <h3 className="font-semibold text-lg">Probar envío de email</h3>
            <div className="flex gap-2">
              <div className="flex-1">
                <Label htmlFor="test-email">Email de prueba</Label>
                <Input
                  id="test-email"
                  type="email"
                  placeholder="tu@email.com"
                  value={testEmail}
                  onChange={(e) => setTestEmail(e.target.value)}
                />
              </div>
              <div className="flex items-end">
                <Button onClick={handleTestEmail} disabled={isTesting || !testEmail}>
                  {isTesting ? "Enviando..." : "Enviar prueba"}
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* WhatsApp Integration */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-500/10">
                <svg
                  className="h-6 w-6 text-green-500"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                </svg>
              </div>
              <div>
                <CardTitle>WhatsApp Business API</CardTitle>
                <CardDescription>Envío de notificaciones por WhatsApp</CardDescription>
              </div>
            </div>
            <Badge variant="secondary" className="gap-1">
              <XCircle className="h-3 w-3" />
              Pendiente
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            La integración de WhatsApp Business está lista en el código. Para activarla, necesitas configurar las
            siguientes variables de entorno:
          </p>
          <div className="space-y-2">
            <code className="block p-2 rounded bg-muted font-mono text-xs">
              WHATSAPP_API_URL=https://graph.facebook.com/v17.0
            </code>
            <code className="block p-2 rounded bg-muted font-mono text-xs">WHATSAPP_API_KEY=tu_token_de_acceso</code>
            <code className="block p-2 rounded bg-muted font-mono text-xs">
              WHATSAPP_PHONE_NUMBER_ID=tu_phone_number_id
            </code>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
