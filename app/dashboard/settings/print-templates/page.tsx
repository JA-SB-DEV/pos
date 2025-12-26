"use client"

import { useState, useEffect } from "react"
import { createBrowserClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { toast } from "sonner"
import { Save, FileText } from "lucide-react"

interface PrintTemplate {
  id: string
  template_name: string
  template_type: "carta" | "a4" | "thermal"
  company_name: string
  company_logo_url: string | null
  company_address: string | null
  company_phone: string | null
  company_email: string | null
  company_tax_id: string | null
  company_website: string | null
  header_color: string
  accent_color: string
  font_family: string
  show_logo: boolean
  show_watermark: boolean
  watermark_text: string | null
  footer_text: string | null
  is_default: boolean
}

export default function PrintTemplatesPage() {
  const [template, setTemplate] = useState<PrintTemplate | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    loadDefaultTemplate()
  }, [])

  async function loadDefaultTemplate() {
    const supabase = createBrowserClient()
    const { data, error } = await supabase.from("print_templates").select("*").eq("is_default", true).single()

    if (error && error.code !== "PGRST116") {
      console.error("Error loading template:", error)
      toast.error("Error al cargar la plantilla")
    } else if (data) {
      setTemplate(data)
    } else {
      // Create default template if none exists
      const { data: newTemplate, error: createError } = await supabase
        .from("print_templates")
        .insert({
          template_name: "Plantilla Predeterminada",
          template_type: "carta",
          company_name: "Kyros ERP",
          header_color: "#1a1a1a",
          accent_color: "#3b82f6",
          font_family: "Helvetica",
          show_logo: true,
          show_watermark: false,
          is_default: true,
        })
        .select()
        .single()

      if (createError) {
        console.error("Error creating template:", createError)
        toast.error("Error al crear plantilla")
      } else {
        setTemplate(newTemplate)
      }
    }
    setLoading(false)
  }

  async function handleSave() {
    if (!template) return

    setSaving(true)
    const supabase = createBrowserClient()

    const { error } = await supabase
      .from("print_templates")
      .update({
        template_name: template.template_name,
        template_type: template.template_type,
        company_name: template.company_name,
        company_logo_url: template.company_logo_url,
        company_address: template.company_address,
        company_phone: template.company_phone,
        company_email: template.company_email,
        company_tax_id: template.company_tax_id,
        company_website: template.company_website,
        header_color: template.header_color,
        accent_color: template.accent_color,
        font_family: template.font_family,
        show_logo: template.show_logo,
        show_watermark: template.show_watermark,
        watermark_text: template.watermark_text,
        footer_text: template.footer_text,
        updated_at: new Date().toISOString(),
      })
      .eq("id", template.id)

    if (error) {
      console.error("Error saving template:", error)
      toast.error("Error al guardar la plantilla")
    } else {
      toast.success("Plantilla guardada exitosamente")
    }
    setSaving(false)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent mb-4" />
          <p className="text-muted-foreground">Cargando configuración...</p>
        </div>
      </div>
    )
  }

  if (!template) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-muted-foreground">No se encontró ninguna plantilla</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Plantillas de Impresión</h1>
          <p className="text-muted-foreground">Personaliza cómo se verán tus facturas impresas</p>
        </div>
        <Button onClick={handleSave} disabled={saving}>
          <Save className="h-4 w-4 mr-2" />
          {saving ? "Guardando..." : "Guardar Cambios"}
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Información de la Empresa */}
        <Card>
          <CardHeader>
            <CardTitle>Información de la Empresa</CardTitle>
            <CardDescription>Esta información aparecerá en todas las facturas</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="company_name">Nombre de la Empresa *</Label>
              <Input
                id="company_name"
                value={template.company_name || ""}
                onChange={(e) => setTemplate({ ...template, company_name: e.target.value })}
              />
            </div>

            <div>
              <Label htmlFor="company_tax_id">NIT / RUT</Label>
              <Input
                id="company_tax_id"
                value={template.company_tax_id || ""}
                onChange={(e) => setTemplate({ ...template, company_tax_id: e.target.value })}
                placeholder="123456789-0"
              />
            </div>

            <div>
              <Label htmlFor="company_address">Dirección</Label>
              <Textarea
                id="company_address"
                value={template.company_address || ""}
                onChange={(e) => setTemplate({ ...template, company_address: e.target.value })}
                placeholder="Calle Principal #123, Ciudad, País"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="company_phone">Teléfono</Label>
                <Input
                  id="company_phone"
                  value={template.company_phone || ""}
                  onChange={(e) => setTemplate({ ...template, company_phone: e.target.value })}
                  placeholder="+57 300 123 4567"
                />
              </div>

              <div>
                <Label htmlFor="company_email">Email</Label>
                <Input
                  id="company_email"
                  type="email"
                  value={template.company_email || ""}
                  onChange={(e) => setTemplate({ ...template, company_email: e.target.value })}
                  placeholder="contacto@empresa.com"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="company_website">Sitio Web</Label>
              <Input
                id="company_website"
                value={template.company_website || ""}
                onChange={(e) => setTemplate({ ...template, company_website: e.target.value })}
                placeholder="www.empresa.com"
              />
            </div>
          </CardContent>
        </Card>

        {/* Diseño y Formato */}
        <Card>
          <CardHeader>
            <CardTitle>Diseño y Formato</CardTitle>
            <CardDescription>Personaliza la apariencia de tus facturas</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="template_type">Formato de Papel</Label>
              <Select
                value={template.template_type}
                onValueChange={(value) => setTemplate({ ...template, template_type: value as any })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="carta">Carta (8.5" x 11")</SelectItem>
                  <SelectItem value="a4">A4 (210mm x 297mm)</SelectItem>
                  <SelectItem value="thermal">Ticket Térmico (80mm)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="font_family">Familia de Fuente</Label>
              <Select
                value={template.font_family}
                onValueChange={(value) => setTemplate({ ...template, font_family: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Helvetica">Helvetica</SelectItem>
                  <SelectItem value="Arial">Arial</SelectItem>
                  <SelectItem value="Times New Roman">Times New Roman</SelectItem>
                  <SelectItem value="Courier">Courier</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="header_color">Color del Encabezado</Label>
                <div className="flex gap-2">
                  <Input
                    id="header_color"
                    type="color"
                    value={template.header_color}
                    onChange={(e) => setTemplate({ ...template, header_color: e.target.value })}
                    className="w-20 h-10"
                  />
                  <Input
                    value={template.header_color}
                    onChange={(e) => setTemplate({ ...template, header_color: e.target.value })}
                    placeholder="#1a1a1a"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="accent_color">Color de Acento</Label>
                <div className="flex gap-2">
                  <Input
                    id="accent_color"
                    type="color"
                    value={template.accent_color}
                    onChange={(e) => setTemplate({ ...template, accent_color: e.target.value })}
                    className="w-20 h-10"
                  />
                  <Input
                    value={template.accent_color}
                    onChange={(e) => setTemplate({ ...template, accent_color: e.target.value })}
                    placeholder="#3b82f6"
                  />
                </div>
              </div>
            </div>

            <div>
              <Label htmlFor="company_logo_url">URL del Logo</Label>
              <Input
                id="company_logo_url"
                value={template.company_logo_url || ""}
                onChange={(e) => setTemplate({ ...template, company_logo_url: e.target.value })}
                placeholder="https://ejemplo.com/logo.png"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Sube tu logo a un servicio de hosting y pega la URL aquí
              </p>
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Mostrar Logo</Label>
                <p className="text-xs text-muted-foreground">Incluir logo en las facturas</p>
              </div>
              <Switch
                checked={template.show_logo}
                onCheckedChange={(checked) => setTemplate({ ...template, show_logo: checked })}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Marca de Agua</Label>
                <p className="text-xs text-muted-foreground">Agregar marca de agua al fondo</p>
              </div>
              <Switch
                checked={template.show_watermark}
                onCheckedChange={(checked) => setTemplate({ ...template, show_watermark: checked })}
              />
            </div>

            {template.show_watermark && (
              <div>
                <Label htmlFor="watermark_text">Texto de Marca de Agua</Label>
                <Input
                  id="watermark_text"
                  value={template.watermark_text || ""}
                  onChange={(e) => setTemplate({ ...template, watermark_text: e.target.value })}
                  placeholder="COPIA"
                />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pie de Página */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Pie de Página</CardTitle>
            <CardDescription>Texto que aparecerá al final de cada factura</CardDescription>
          </CardHeader>
          <CardContent>
            <Textarea
              value={template.footer_text || ""}
              onChange={(e) => setTemplate({ ...template, footer_text: e.target.value })}
              placeholder="Gracias por su negocio. Para cualquier consulta, contáctenos."
              rows={3}
            />
          </CardContent>
        </Card>
      </div>

      {/* Vista Previa */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Vista Previa
          </CardTitle>
          <CardDescription>Así se verá tu factura con la configuración actual</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg p-6 bg-white" style={{ fontFamily: template.font_family }}>
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-bold" style={{ color: template.header_color }}>
                  {template.company_name}
                </h2>
                {template.company_tax_id && <p className="text-sm text-gray-600">{template.company_tax_id}</p>}
                {template.company_address && <p className="text-sm text-gray-600 mt-1">{template.company_address}</p>}
                {template.company_phone && <p className="text-sm text-gray-600">{template.company_phone}</p>}
              </div>
              <div className="text-right">
                <h3 className="text-xl font-bold" style={{ color: template.accent_color }}>
                  FACTURA
                </h3>
                <p className="text-sm text-gray-600">#INV-001</p>
              </div>
            </div>

            <div className="border-t border-b py-4 my-4">
              <p className="text-sm text-gray-600">Ejemplo de línea de producto</p>
            </div>

            {template.footer_text && (
              <div className="text-center text-sm text-gray-600 mt-6 pt-4 border-t">{template.footer_text}</div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
