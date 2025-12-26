"use client"

import { useState, useEffect } from "react"
import { createBrowserClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Building2, FileText, Key, Plus, Shield, Trash2, Edit, CheckCircle, AlertCircle, Clock } from "lucide-react"
import { toast } from "sonner"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { calculateDV, validateNIT } from "@/lib/dian/cufe-generator"
import type { DIANCompanyConfig, DIANResolution } from "@/lib/dian/types"

export default function DIANSettingsPage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [config, setConfig] = useState<DIANCompanyConfig | null>(null)
  const [resolutions, setResolutions] = useState<DIANResolution[]>([])
  const [resolutionDialogOpen, setResolutionDialogOpen] = useState(false)
  const [editingResolution, setEditingResolution] = useState<DIANResolution | null>(null)
  const [supabase, setSupabase] = useState<any>(null)

  // Form state for company config
  const [formData, setFormData] = useState({
    business_name: "",
    trade_name: "",
    nit: "",
    dv: "",
    tax_regime: "responsable_iva",
    economic_activity_code: "",
    economic_activity_description: "",
    address: "",
    city_code: "",
    city_name: "",
    department_code: "",
    department_name: "",
    postal_code: "",
    phone: "",
    email: "",
    software_id: "",
    software_pin: "",
    test_set_id: "",
    environment: "test",
  })

  // Form state for resolution
  const [resolutionForm, setResolutionForm] = useState({
    resolution_number: "",
    resolution_date: "",
    prefix: "",
    range_from: "",
    range_to: "",
    valid_from: "",
    valid_to: "",
    technical_key: "",
    document_type: "invoice",
  })

  useEffect(() => {
    const client = createBrowserClient()
    if (client) {
      setSupabase(client)
    }
  }, [])

  useEffect(() => {
    if (supabase) {
      loadData()
    }
  }, [supabase])

  async function loadData() {
    if (!supabase) return
    setLoading(true)

    try {
      // Cargar configuración
      const { data: configData } = await supabase
        .from("dian_company_config")
        .select("*")
        .eq("is_active", true)
        .maybeSingle()

      if (configData) {
        setConfig(configData)
        setFormData({
          business_name: configData.business_name || "",
          trade_name: configData.trade_name || "",
          nit: configData.nit || "",
          dv: configData.dv || "",
          tax_regime: configData.tax_regime || "responsable_iva",
          economic_activity_code: configData.economic_activity_code || "",
          economic_activity_description: configData.economic_activity_description || "",
          address: configData.address || "",
          city_code: configData.city_code || "",
          city_name: configData.city_name || "",
          department_code: configData.department_code || "",
          department_name: configData.department_name || "",
          postal_code: configData.postal_code || "",
          phone: configData.phone || "",
          email: configData.email || "",
          software_id: configData.software_id || "",
          software_pin: configData.software_pin || "",
          test_set_id: configData.test_set_id || "",
          environment: configData.environment || "test",
        })
      }

      // Cargar resoluciones
      const { data: resolutionsData } = await supabase
        .from("dian_resolutions")
        .select("*")
        .order("created_at", { ascending: false })

      setResolutions(resolutionsData || [])
    } catch (error) {
      console.error("[v0] Error loading DIAN config:", error)
    } finally {
      setLoading(false)
    }
  }

  async function handleSaveConfig() {
    if (!supabase) return
    setSaving(true)

    try {
      // Validar NIT
      if (formData.nit && formData.dv) {
        if (!validateNIT(formData.nit, formData.dv)) {
          toast.error("El dígito de verificación del NIT es incorrecto")
          setSaving(false)
          return
        }
      }

      const dataToSave = {
        ...formData,
        is_active: true,
        updated_at: new Date().toISOString(),
      }

      if (config?.id) {
        const { error } = await supabase.from("dian_company_config").update(dataToSave).eq("id", config.id)

        if (error) throw error
      } else {
        const { error } = await supabase.from("dian_company_config").insert(dataToSave)

        if (error) throw error
      }

      toast.success("Configuración guardada correctamente")
      loadData()
    } catch (error: any) {
      console.error("[v0] Error saving config:", error)
      toast.error(error.message || "Error al guardar configuración")
    } finally {
      setSaving(false)
    }
  }

  async function handleSaveResolution() {
    if (!supabase) return
    setSaving(true)

    try {
      const dataToSave = {
        resolution_number: resolutionForm.resolution_number,
        resolution_date: resolutionForm.resolution_date,
        prefix: resolutionForm.prefix,
        range_from: Number.parseInt(resolutionForm.range_from),
        range_to: Number.parseInt(resolutionForm.range_to),
        current_number: editingResolution?.current_number || Number.parseInt(resolutionForm.range_from),
        valid_from: resolutionForm.valid_from,
        valid_to: resolutionForm.valid_to,
        technical_key: resolutionForm.technical_key || null,
        document_type: resolutionForm.document_type,
        is_active: true,
        updated_at: new Date().toISOString(),
      }

      if (editingResolution?.id) {
        const { error } = await supabase.from("dian_resolutions").update(dataToSave).eq("id", editingResolution.id)

        if (error) throw error
      } else {
        const { error } = await supabase.from("dian_resolutions").insert(dataToSave)

        if (error) throw error
      }

      toast.success("Resolución guardada correctamente")
      setResolutionDialogOpen(false)
      setEditingResolution(null)
      resetResolutionForm()
      loadData()
    } catch (error: any) {
      console.error("[v0] Error saving resolution:", error)
      toast.error(error.message || "Error al guardar resolución")
    } finally {
      setSaving(false)
    }
  }

  async function handleDeleteResolution(id: string) {
    if (!supabase) return
    if (!confirm("¿Estás seguro de eliminar esta resolución?")) return

    try {
      const { error } = await supabase.from("dian_resolutions").delete().eq("id", id)

      if (error) throw error
      toast.success("Resolución eliminada")
      loadData()
    } catch (error: any) {
      toast.error(error.message || "Error al eliminar resolución")
    }
  }

  function resetResolutionForm() {
    setResolutionForm({
      resolution_number: "",
      resolution_date: "",
      prefix: "",
      range_from: "",
      range_to: "",
      valid_from: "",
      valid_to: "",
      technical_key: "",
      document_type: "invoice",
    })
  }

  function handleCalculateDV() {
    if (formData.nit) {
      const dv = calculateDV(formData.nit)
      setFormData({ ...formData, dv })
    }
  }

  function isResolutionExpired(validTo: string): boolean {
    return new Date(validTo) < new Date()
  }

  function isResolutionExpiringSoon(validTo: string): boolean {
    const thirtyDaysFromNow = new Date()
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30)
    return new Date(validTo) <= thirtyDaysFromNow && new Date(validTo) >= new Date()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    )
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Facturación Electrónica DIAN</h1>
          <p className="text-muted-foreground">Configura los parámetros para la emisión de documentos electrónicos</p>
        </div>
        <Badge variant={formData.environment === "production" ? "default" : "secondary"}>
          {formData.environment === "production" ? "Producción" : "Pruebas"}
        </Badge>
      </div>

      <Tabs defaultValue="company" className="space-y-6">
        <TabsList>
          <TabsTrigger value="company" className="gap-2">
            <Building2 className="h-4 w-4" />
            Datos Empresa
          </TabsTrigger>
          <TabsTrigger value="resolutions" className="gap-2">
            <FileText className="h-4 w-4" />
            Resoluciones
          </TabsTrigger>
          <TabsTrigger value="technical" className="gap-2">
            <Key className="h-4 w-4" />
            Configuración Técnica
          </TabsTrigger>
        </TabsList>

        {/* Company Data Tab */}
        <TabsContent value="company" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Información de la Empresa</CardTitle>
              <CardDescription>Datos del emisor para los documentos electrónicos</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Razón Social *</Label>
                  <Input
                    value={formData.business_name}
                    onChange={(e) => setFormData({ ...formData, business_name: e.target.value })}
                    placeholder="Razón social de la empresa"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Nombre Comercial</Label>
                  <Input
                    value={formData.trade_name}
                    onChange={(e) => setFormData({ ...formData, trade_name: e.target.value })}
                    placeholder="Nombre comercial (opcional)"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>NIT *</Label>
                  <Input
                    value={formData.nit}
                    onChange={(e) => setFormData({ ...formData, nit: e.target.value.replace(/[^0-9]/g, "") })}
                    placeholder="900123456"
                  />
                </div>
                <div className="space-y-2">
                  <Label>DV *</Label>
                  <div className="flex gap-2">
                    <Input
                      value={formData.dv}
                      onChange={(e) => setFormData({ ...formData, dv: e.target.value })}
                      placeholder="1"
                      maxLength={1}
                    />
                    <Button type="button" variant="outline" onClick={handleCalculateDV}>
                      Calcular
                    </Button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Régimen Tributario *</Label>
                  <Select
                    value={formData.tax_regime}
                    onValueChange={(value) => setFormData({ ...formData, tax_regime: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="responsable_iva">Responsable de IVA</SelectItem>
                      <SelectItem value="no_responsable_iva">No Responsable de IVA</SelectItem>
                      <SelectItem value="gran_contribuyente">Gran Contribuyente</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Código Actividad Económica</Label>
                  <Input
                    value={formData.economic_activity_code}
                    onChange={(e) => setFormData({ ...formData, economic_activity_code: e.target.value })}
                    placeholder="4711"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Descripción Actividad</Label>
                  <Input
                    value={formData.economic_activity_description}
                    onChange={(e) => setFormData({ ...formData, economic_activity_description: e.target.value })}
                    placeholder="Comercio al por menor..."
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Dirección *</Label>
                <Input
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Calle 123 # 45-67"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label>Código Ciudad *</Label>
                  <Input
                    value={formData.city_code}
                    onChange={(e) => setFormData({ ...formData, city_code: e.target.value })}
                    placeholder="11001"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Ciudad *</Label>
                  <Input
                    value={formData.city_name}
                    onChange={(e) => setFormData({ ...formData, city_name: e.target.value })}
                    placeholder="Bogotá"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Código Departamento *</Label>
                  <Input
                    value={formData.department_code}
                    onChange={(e) => setFormData({ ...formData, department_code: e.target.value })}
                    placeholder="11"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Departamento *</Label>
                  <Input
                    value={formData.department_name}
                    onChange={(e) => setFormData({ ...formData, department_name: e.target.value })}
                    placeholder="Bogotá D.C."
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Teléfono</Label>
                  <Input
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="601 1234567"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Email *</Label>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="facturacion@empresa.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Código Postal</Label>
                  <Input
                    value={formData.postal_code}
                    onChange={(e) => setFormData({ ...formData, postal_code: e.target.value })}
                    placeholder="110111"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={handleSaveConfig} disabled={saving}>
                  {saving ? "Guardando..." : "Guardar Configuración"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Resolutions Tab */}
        <TabsContent value="resolutions" className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Resoluciones de Facturación</CardTitle>
                <CardDescription>Gestiona las resoluciones autorizadas por la DIAN</CardDescription>
              </div>
              <Dialog open={resolutionDialogOpen} onOpenChange={setResolutionDialogOpen}>
                <DialogTrigger asChild>
                  <Button
                    className="gap-2"
                    onClick={() => {
                      resetResolutionForm()
                      setEditingResolution(null)
                    }}
                  >
                    <Plus className="h-4 w-4" />
                    Nueva Resolución
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>{editingResolution ? "Editar Resolución" : "Nueva Resolución"}</DialogTitle>
                    <DialogDescription>Ingresa los datos de la resolución autorizada por la DIAN</DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Número de Resolución *</Label>
                        <Input
                          value={resolutionForm.resolution_number}
                          onChange={(e) => setResolutionForm({ ...resolutionForm, resolution_number: e.target.value })}
                          placeholder="18760000001"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Fecha de Resolución *</Label>
                        <Input
                          type="date"
                          value={resolutionForm.resolution_date}
                          onChange={(e) => setResolutionForm({ ...resolutionForm, resolution_date: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label>Prefijo *</Label>
                        <Input
                          value={resolutionForm.prefix}
                          onChange={(e) =>
                            setResolutionForm({ ...resolutionForm, prefix: e.target.value.toUpperCase() })
                          }
                          placeholder="SETP"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Rango Desde *</Label>
                        <Input
                          type="number"
                          value={resolutionForm.range_from}
                          onChange={(e) => setResolutionForm({ ...resolutionForm, range_from: e.target.value })}
                          placeholder="1"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Rango Hasta *</Label>
                        <Input
                          type="number"
                          value={resolutionForm.range_to}
                          onChange={(e) => setResolutionForm({ ...resolutionForm, range_to: e.target.value })}
                          placeholder="5000000"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Vigencia Desde *</Label>
                        <Input
                          type="date"
                          value={resolutionForm.valid_from}
                          onChange={(e) => setResolutionForm({ ...resolutionForm, valid_from: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Vigencia Hasta *</Label>
                        <Input
                          type="date"
                          value={resolutionForm.valid_to}
                          onChange={(e) => setResolutionForm({ ...resolutionForm, valid_to: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Tipo de Documento *</Label>
                        <Select
                          value={resolutionForm.document_type}
                          onValueChange={(value) => setResolutionForm({ ...resolutionForm, document_type: value })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="invoice">Factura de Venta</SelectItem>
                            <SelectItem value="credit_note">Nota Crédito</SelectItem>
                            <SelectItem value="debit_note">Nota Débito</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Clave Técnica (Pruebas)</Label>
                        <Input
                          value={resolutionForm.technical_key}
                          onChange={(e) => setResolutionForm({ ...resolutionForm, technical_key: e.target.value })}
                          placeholder="fc8eac422eba16e22ffd8c6f94b3f40a6e38162c"
                        />
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setResolutionDialogOpen(false)}>
                      Cancelar
                    </Button>
                    <Button onClick={handleSaveResolution} disabled={saving}>
                      {saving ? "Guardando..." : "Guardar"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              {resolutions.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
                  <p className="text-muted-foreground">No hay resoluciones configuradas</p>
                  <p className="text-sm text-muted-foreground">Agrega una resolución para comenzar a facturar</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Resolución</TableHead>
                      <TableHead>Prefijo</TableHead>
                      <TableHead>Rango</TableHead>
                      <TableHead>Consecutivo</TableHead>
                      <TableHead>Vigencia</TableHead>
                      <TableHead>Tipo</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {resolutions.map((resolution) => (
                      <TableRow key={resolution.id}>
                        <TableCell className="font-medium">{resolution.resolution_number}</TableCell>
                        <TableCell>{resolution.prefix}</TableCell>
                        <TableCell>
                          {resolution.range_from.toLocaleString()} - {resolution.range_to.toLocaleString()}
                        </TableCell>
                        <TableCell className="font-mono">{resolution.current_number.toLocaleString()}</TableCell>
                        <TableCell>
                          {format(new Date(resolution.valid_from), "dd/MM/yyyy", { locale: es })} -{" "}
                          {format(new Date(resolution.valid_to), "dd/MM/yyyy", { locale: es })}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {resolution.document_type === "invoice"
                              ? "Factura"
                              : resolution.document_type === "credit_note"
                                ? "Nota Crédito"
                                : "Nota Débito"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {isResolutionExpired(resolution.valid_to) ? (
                            <Badge variant="destructive" className="gap-1">
                              <AlertCircle className="h-3 w-3" />
                              Vencida
                            </Badge>
                          ) : isResolutionExpiringSoon(resolution.valid_to) ? (
                            <Badge variant="secondary" className="gap-1 bg-yellow-100 text-yellow-800">
                              <Clock className="h-3 w-3" />
                              Por Vencer
                            </Badge>
                          ) : resolution.is_active ? (
                            <Badge variant="default" className="gap-1 bg-green-100 text-green-800">
                              <CheckCircle className="h-3 w-3" />
                              Activa
                            </Badge>
                          ) : (
                            <Badge variant="secondary">Inactiva</Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                setEditingResolution(resolution)
                                setResolutionForm({
                                  resolution_number: resolution.resolution_number,
                                  resolution_date: resolution.resolution_date,
                                  prefix: resolution.prefix,
                                  range_from: resolution.range_from.toString(),
                                  range_to: resolution.range_to.toString(),
                                  valid_from: resolution.valid_from,
                                  valid_to: resolution.valid_to,
                                  technical_key: resolution.technical_key || "",
                                  document_type: resolution.document_type,
                                })
                                setResolutionDialogOpen(true)
                              }}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => handleDeleteResolution(resolution.id)}>
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Technical Config Tab */}
        <TabsContent value="technical" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Configuración Técnica DIAN</CardTitle>
              <CardDescription>Parámetros de conexión con el servicio de facturación electrónica</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <Alert>
                <Shield className="h-4 w-4" />
                <AlertDescription>
                  Estos datos son proporcionados por la DIAN al habilitar tu software de facturación. Mantenlos seguros
                  y no los compartas.
                </AlertDescription>
              </Alert>

              <div className="space-y-2">
                <Label>Ambiente</Label>
                <Select
                  value={formData.environment}
                  onValueChange={(value) => setFormData({ ...formData, environment: value })}
                >
                  <SelectTrigger className="w-[200px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="test">Pruebas (Habilitación)</SelectItem>
                    <SelectItem value="production">Producción</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Software ID</Label>
                  <Input
                    value={formData.software_id}
                    onChange={(e) => setFormData({ ...formData, software_id: e.target.value })}
                    placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Software PIN</Label>
                  <Input
                    type="password"
                    value={formData.software_pin}
                    onChange={(e) => setFormData({ ...formData, software_pin: e.target.value })}
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Test Set ID (Solo para ambiente de pruebas)</Label>
                <Input
                  value={formData.test_set_id}
                  onChange={(e) => setFormData({ ...formData, test_set_id: e.target.value })}
                  placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                />
              </div>

              <div className="flex justify-end">
                <Button onClick={handleSaveConfig} disabled={saving}>
                  {saving ? "Guardando..." : "Guardar Configuración"}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Certificado Digital</CardTitle>
              <CardDescription>Certificado para la firma digital de documentos electrónicos</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert variant="default">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  El certificado digital (.p12 o .pfx) es requerido para firmar los documentos electrónicos. Debe ser un
                  certificado de firma digital válido emitido por una entidad certificadora autorizada.
                </AlertDescription>
              </Alert>

              <div className="border-2 border-dashed rounded-lg p-6 text-center">
                <Shield className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
                <p className="text-muted-foreground mb-2">
                  Arrastra tu certificado digital aquí o haz clic para seleccionar
                </p>
                <Button variant="outline">Seleccionar Certificado</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
