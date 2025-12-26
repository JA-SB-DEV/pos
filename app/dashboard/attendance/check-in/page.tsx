"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Clock, MapPin, Loader2, ArrowLeft, CheckCircle2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { format } from "date-fns"
import { es } from "date-fns/locale"

export default function CheckInPage() {
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)
  const [currentTime, setCurrentTime] = useState(new Date())
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [employee, setEmployee] = useState<any>(null)
  const [todayRecord, setTodayRecord] = useState<any>(null)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    loadUserAndRecord()
    requestLocation()
  }, [])

  const loadUserAndRecord = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) {
        toast.error("No se encontró sesión de usuario")
        return
      }

      const { data: emp, error: empError } = await supabase
        .from("employees")
        .select("*")
        .eq("email", user.email)
        .single()

      if (empError || !emp) {
        toast.error("No se encontró un perfil de empleado asociado a este usuario")
        setLoading(false)
        return
      }

      setEmployee(emp)

      const today = new Date().toISOString().split("T")[0]
      const { data: record } = await supabase
        .from("attendance_records")
        .select("*")
        .eq("employee_id", emp.id)
        .eq("date", today)
        .single()

      setTodayRecord(record)
    } catch (error) {
      console.error("Error:", error)
    } finally {
      setLoading(false)
    }
  }

  const requestLocation = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          })
        },
        (error) => {
          console.error("Error getting location:", error)
          toast.warning("No se pudo obtener la ubicación. Se registrará sin coordenadas.")
        },
      )
    }
  }

  const handleCheckIn = async () => {
    if (!employee) return
    setProcessing(true)

    try {
      // Get config for tolerance
      const { data: config } = await supabase.from("attendance_config").select("*").single()
      const tolerance = config?.late_tolerance_minutes || 15

      // Get default shift
      const { data: defaultShift } = await supabase
        .from("attendance_shifts")
        .select("*")
        .eq("is_default", true)
        .single()
      const startLimit = defaultShift?.start_time || "08:00:00"

      const now = new Date()
      const startLimitDate = new Date()
      const [limitHours, limitMinutes] = startLimit.split(":")
      startLimitDate.setHours(Number.parseInt(limitHours), Number.parseInt(limitMinutes) + tolerance, 0)

      const isLate = now > startLimitDate
      const status = isLate ? "late" : "present"

      const { error } = await supabase.from("attendance_records").insert({
        employee_id: employee.id,
        date: now.toISOString().split("T")[0],
        check_in: now.toISOString(),
        check_in_latitude: location?.lat,
        check_in_longitude: location?.lng,
        status: status,
      })

      if (error) throw error

      toast.success(isLate ? "Entrada registrada (con retraso)" : "Entrada registrada correctamente")
      loadUserAndRecord()
    } catch (error: any) {
      toast.error(error.message || "Error al registrar entrada")
    } finally {
      setProcessing(false)
    }
  }

  const handleCheckOut = async () => {
    if (!todayRecord) return
    setProcessing(true)

    try {
      const now = new Date()

      // Calculate worked hours
      const checkInDate = new Date(todayRecord.check_in)
      const diffMs = now.getTime() - checkInDate.getTime()
      const workedHours = diffMs / (1000 * 60 * 60)

      const { error } = await supabase
        .from("attendance_records")
        .update({
          check_out: now.toISOString(),
          check_out_latitude: location?.lat,
          check_out_longitude: location?.lng,
          worked_hours: Number.parseFloat(workedHours.toFixed(2)),
        })
        .eq("id", todayRecord.id)

      if (error) throw error

      toast.success("Salida registrada correctamente")
      loadUserAndRecord()
    } catch (error: any) {
      toast.error(error.message || "Error al registrar salida")
    } finally {
      setProcessing(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    )
  }

  if (!employee) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <h2 className="text-xl font-semibold text-red-600">Acceso Denegado</h2>
        <p className="text-muted-foreground">Tu usuario no está vinculado a un registro de empleado.</p>
        <Button variant="outline" onClick={() => router.back()}>
          Volver
        </Button>
      </div>
    )
  }

  return (
    <div className="max-w-md mx-auto space-y-6 pt-10">
      <Button variant="ghost" onClick={() => router.back()} className="mb-4">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Volver
      </Button>

      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Registro de Asistencia</h1>
        <p className="text-muted-foreground">{format(currentTime, "EEEE, d 'de' MMMM", { locale: es })}</p>
      </div>

      <Card className="border-t-4 border-t-blue-600 shadow-xl">
        <CardContent className="pt-10 pb-10 flex flex-col items-center space-y-8">
          {/* Clock Display */}
          <div className="relative">
            <div className="absolute inset-0 bg-blue-100 rounded-full blur-xl opacity-50 animate-pulse"></div>
            <div className="relative bg-white p-6 rounded-full border-4 border-slate-100 shadow-inner">
              <Clock className="h-16 w-16 text-blue-600" />
            </div>
          </div>

          <div className="text-center">
            <div className="text-5xl font-bold font-mono text-slate-900 tracking-wider">
              {format(currentTime, "HH:mm:ss")}
            </div>
            {location && (
              <div className="flex items-center justify-center mt-2 text-xs text-green-600">
                <MapPin className="h-3 w-3 mr-1" />
                Ubicación detectada
              </div>
            )}
          </div>

          <div className="w-full space-y-4">
            {!todayRecord ? (
              <Button
                size="lg"
                className="w-full h-16 text-lg bg-green-600 hover:bg-green-700 shadow-lg transition-all hover:scale-[1.02]"
                onClick={handleCheckIn}
                disabled={processing}
              >
                {processing ? (
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                ) : (
                  <CheckCircle2 className="mr-2 h-6 w-6" />
                )}
                Registrar Entrada
              </Button>
            ) : !todayRecord.check_out ? (
              <div className="space-y-4 w-full">
                <div className="bg-green-50 rounded-lg p-4 text-center border border-green-200">
                  <p className="text-sm text-green-800 font-medium">Entrada registrada a las</p>
                  <p className="text-2xl font-bold text-green-900">{format(new Date(todayRecord.check_in), "HH:mm")}</p>
                </div>
                <Button
                  size="lg"
                  className="w-full h-16 text-lg bg-red-600 hover:bg-red-700 shadow-lg transition-all hover:scale-[1.02]"
                  onClick={handleCheckOut}
                  disabled={processing}
                >
                  {processing ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Clock className="mr-2 h-6 w-6" />}
                  Registrar Salida
                </Button>
              </div>
            ) : (
              <div className="bg-slate-50 rounded-lg p-6 text-center border w-full space-y-2">
                <CheckCircle2 className="h-8 w-8 text-slate-400 mx-auto" />
                <h3 className="font-semibold text-slate-900">Jornada Completada</h3>
                <p className="text-sm text-muted-foreground">Has registrado tu entrada y salida hoy.</p>
                <div className="flex justify-center gap-4 text-sm pt-2">
                  <div>
                    <span className="text-muted-foreground block">Entrada</span>
                    <span className="font-medium">{format(new Date(todayRecord.check_in), "HH:mm")}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block">Salida</span>
                    <span className="font-medium">{format(new Date(todayRecord.check_out), "HH:mm")}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <p className="text-center text-xs text-muted-foreground">Kyros ERP - Sistema de Control de Asistencia v2.0</p>
    </div>
  )
}
