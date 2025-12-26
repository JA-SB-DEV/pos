"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { toast } from "sonner"
import { Loader2, Save, MapPin, CheckCircle } from "lucide-react"

export default function AttendanceSettingsPage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [configId, setConfigId] = useState<string | null>(null)
  const [config, setConfig] = useState({
    company_latitude: 4.6097,
    company_longitude: -74.0817,
    allowed_radius_meters: 100,
    late_tolerance_minutes: 15,
    default_start_time: "08:00",
    default_end_time: "17:00",
    is_active: true,
  })
  const supabase = createClient()

  useEffect(() => {
    loadConfig()
  }, [])

  const loadConfig = async () => {
    try {
      const { data, error } = await supabase.from("attendance_config").select("*").limit(1).single()

      if (data) {
        setConfigId(data.id)
        setConfig({
          company_latitude: data.company_latitude || 4.6097,
          company_longitude: data.company_longitude || -74.0817,
          allowed_radius_meters: data.allowed_radius_meters || 100,
          late_tolerance_minutes: data.late_tolerance_minutes || 15,
          default_start_time: data.default_start_time || "08:00",
          default_end_time: data.default_end_time || "17:00",
          is_active: data.is_active ?? true,
        })
      }
    } catch (error) {
      console.log("No existing config found, will create on save")
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    setSaving(true)
    setSaved(false)
    try {
      const configData = {
        company_latitude: config.company_latitude,
        company_longitude: config.company_longitude,
        allowed_radius_meters: config.allowed_radius_meters,
        late_tolerance_minutes: config.late_tolerance_minutes,
        default_start_time: config.default_start_time,
        default_end_time: config.default_end_time,
        is_active: config.is_active,
        updated_at: new Date().toISOString(),
      }

      let result

      if (configId) {
        // Update existing record
        result = await supabase.from("attendance_config").update(configData).eq("id", configId).select().single()
      } else {
        // Insert new record
        result = await supabase
          .from("attendance_config")
          .insert({
            ...configData,
            id: crypto.randomUUID(),
          })
          .select()
          .single()

        if (result.data) {
          setConfigId(result.data.id)
        }
      }

      if (result.error) throw result.error

      setSaved(true)
      toast.success("Configuración guardada correctamente")

      // Reset saved indicator after 3 seconds
      setTimeout(() => setSaved(false), 3000)
    } catch (error: any) {
      console.error("Error saving config:", error)
      toast.error(error.message || "Error al guardar la configuración")
    } finally {
      setSaving(false)
    }
  }

  const getCurrentLocation = () => {
    if ("geolocation" in navigator) {
      toast.info("Obteniendo ubicación...")
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setConfig({
            ...config,
            company_latitude: position.coords.latitude,
            company_longitude: position.coords.longitude,
          })
          toast.success("Ubicación actual capturada")
        },
        (error) => {
          toast.error("No se pudo obtener la ubicación: " + error.message)
        },
        { enableHighAccuracy: true },
      )
    } else {
      toast.error("Geolocalización no disponible en este navegador")
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Configuración de Asistencia</h1>
        <p className="text-muted-foreground">
          Define los parámetros generales para el control de horarios y ubicación.
        </p>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Ubicación y Geocerca</CardTitle>
            <CardDescription>
              Define la ubicación de la empresa y el radio permitido para marcar asistencia.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Latitud</Label>
                <Input
                  type="number"
                  step="any"
                  value={config.company_latitude}
                  onChange={(e) => setConfig({ ...config, company_latitude: Number.parseFloat(e.target.value) || 0 })}
                />
              </div>
              <div className="space-y-2">
                <Label>Longitud</Label>
                <Input
                  type="number"
                  step="any"
                  value={config.company_longitude}
                  onChange={(e) => setConfig({ ...config, company_longitude: Number.parseFloat(e.target.value) || 0 })}
                />
              </div>
            </div>

            <Button variant="outline" onClick={getCurrentLocation} type="button">
              <MapPin className="mr-2 h-4 w-4" />
              Usar mi ubicación actual
            </Button>

            <div className="space-y-2 pt-2">
              <Label>Radio permitido (metros)</Label>
              <Input
                type="number"
                value={config.allowed_radius_meters}
                onChange={(e) =>
                  setConfig({ ...config, allowed_radius_meters: Number.parseInt(e.target.value) || 100 })
                }
              />
              <p className="text-xs text-muted-foreground">
                Distancia máxima permitida desde el punto central para permitir el registro.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Horarios y Tolerancia</CardTitle>
            <CardDescription>
              Configura los horarios por defecto y el tiempo de gracia para llegadas tarde.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Hora de Entrada (Default)</Label>
                <Input
                  type="time"
                  value={config.default_start_time}
                  onChange={(e) => setConfig({ ...config, default_start_time: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Hora de Salida (Default)</Label>
                <Input
                  type="time"
                  value={config.default_end_time}
                  onChange={(e) => setConfig({ ...config, default_end_time: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Tolerancia de Retraso (minutos)</Label>
              <Input
                type="number"
                value={config.late_tolerance_minutes}
                onChange={(e) =>
                  setConfig({ ...config, late_tolerance_minutes: Number.parseInt(e.target.value) || 15 })
                }
              />
              <p className="text-xs text-muted-foreground">
                Tiempo después de la hora de entrada antes de marcar como "Tarde".
              </p>
            </div>

            <div className="flex items-center space-x-2 pt-4">
              <Switch
                checked={config.is_active}
                onCheckedChange={(checked) => setConfig({ ...config, is_active: checked })}
              />
              <Label>Sistema de Asistencia Activo</Label>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-3">
          {saved && (
            <div className="flex items-center gap-2 text-green-600 animate-in fade-in">
              <CheckCircle className="h-5 w-5" />
              <span>Guardado</span>
            </div>
          )}
          <Button onClick={handleSave} disabled={saving} size="lg" className="bg-primary hover:bg-primary/90">
            {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            Guardar Configuración
          </Button>
        </div>
      </div>
    </div>
  )
}
