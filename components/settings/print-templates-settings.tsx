"use client"

import { useState, useEffect } from "react"
import { createBrowserClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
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

export function PrintTemplatesSettings() {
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
    } else if (data) {
      setTemplate(data)
    } else {
      // Create default template if none exists
      const { data: newTemplate } = await supabase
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

      if (newTemplate) {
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
        footer_text: template.footer_text,
        updated_at: new Date().toISOString(),
      })
      .eq("id", template.id)

    if (error) {
      console.error("Error saving template:", error)
      toast.error("Error al guardar la configuración")
    } else {
      toast.success("Configuración guardada exitosamente")
    }
    setSaving(false)
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent mb-4" />
            <p className="text-muted-foreground">Cargando configuración...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!template) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-64">
          <p className="text-muted-foreground">No se encontró configuración</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Información de la Empresa</CardTitle>
          <CardDescription>Esta información aparecerá en todas las facturas impresas</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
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
          </div>

          <div>
            <Label htmlFor="company_address">Dirección</Label>
            <Textarea
              id="company_address"
              value={template.company_address || ""}
              onChange={(e) => setTemplate({ ...template, company_address: e.target.value })}
              placeholder="Calle Principal #123, Ciudad, País"
              rows={2}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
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

            <div>
              <Label htmlFor="company_website">Sitio Web</Label>
              <Input
                id="company_website"
                value={template.company_website || ""}
                onChange={(e) => setTemplate({ ...template, company_website: e.target.value })}
                placeholder="www.empresa.com"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="company_logo_url">URL del Logo (opcional)</Label>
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
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Personalización de Diseño</CardTitle>
          <CardDescription>Personaliza los colores y tipografía de tus facturas</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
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

          <div>
            <Label htmlFor="footer_text">Texto del Pie de Página</Label>
            <Textarea
              id="footer_text"
              value={template.footer_text || ""}
              onChange={(e) => setTemplate({ ...template, footer_text: e.target.value })}
              placeholder="Gracias por su negocio. Para cualquier consulta, contáctenos."
              rows={2}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Vista Previa
          </CardTitle>
          <CardDescription>Así se verá el encabezado de tu factura</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg p-6 bg-white" style={{ fontFamily: template.font_family }}>
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-2xl font-bold" style={{ color: template.header_color }}>
                  {template.company_name}
                </h2>
                {template.company_tax_id && <p className="text-sm text-gray-600 mt-1">{template.company_tax_id}</p>}
                {template.company_address && <p className="text-sm text-gray-600 mt-1">{template.company_address}</p>}
                <div className="flex gap-3 mt-1">
                  {template.company_phone && <p className="text-sm text-gray-600">{template.company_phone}</p>}
                  {template.company_email && <p className="text-sm text-gray-600">{template.company_email}</p>}
                </div>
              </div>
              <div className="text-right">
                <h3 className="text-xl font-bold" style={{ color: template.accent_color }}>
                  FACTURA
                </h3>
                <p className="text-sm text-gray-600 mt-1">#INV-001</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={saving} size="lg">
          <Save className="h-4 w-4 mr-2" />
          {saving ? "Guardando..." : "Guardar Cambios"}
        </Button>
      </div>
    </div>
  )
}
