"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CalendarDays, Clock, MapPin, CheckCircle2, XCircle, AlertTriangle, Users } from "lucide-react"
import Link from "next/link"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { ModuleHelpButton } from "@/components/ui/module-help-button"

export default function AttendanceDashboard() {
  const [stats, setStats] = useState({
    present: 0,
    late: 0,
    absent: 0,
    totalEmployees: 0,
  })
  const [todayRecord, setTodayRecord] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      const today = new Date().toISOString().split("T")[0]

      // 1. Get stats for all employees today
      const { data: allRecords } = await supabase.from("attendance_records").select("status").eq("date", today)

      const { count: totalEmployees } = await supabase
        .from("employees")
        .select("*", { count: "exact", head: true })
        .eq("status", "active")

      const present = allRecords?.filter((r) => r.status === "present" || r.status === "late").length || 0
      const late = allRecords?.filter((r) => r.status === "late").length || 0

      setStats({
        present,
        late,
        absent: (totalEmployees || 0) - present,
        totalEmployees: totalEmployees || 0,
      })

      // 2. Get current user's record
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (user) {
        const { data: employee } = await supabase.from("employees").select("id").eq("email", user.email).single()

        if (employee) {
          const { data: record } = await supabase
            .from("attendance_records")
            .select("*")
            .eq("employee_id", employee.id)
            .eq("date", today)
            .single()

          setTodayRecord(record)
        }
      }
    } catch (error) {
      console.error("Error loading dashboard:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Control de Asistencia
          </h1>
          <p className="text-muted-foreground">{format(new Date(), "EEEE, d 'de' MMMM 'de' yyyy", { locale: es })}</p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link href="/dashboard/attendance/records">
              <CalendarDays className="mr-2 h-4 w-4" />
              Historial
            </Link>
          </Button>
          <Button asChild className="bg-blue-600 hover:bg-blue-700">
            <Link href="/dashboard/attendance/check-in">
              <Clock className="mr-2 h-4 w-4" />
              Registrar Entrada/Salida
            </Link>
          </Button>
          <ModuleHelpButton moduleKey="attendance" />
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="bg-white border-l-4 border-l-blue-500 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Empleados Activos</CardTitle>
            <Users className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{stats.totalEmployees}</div>
            <p className="text-xs text-muted-foreground">Total en nómina</p>
          </CardContent>
        </Card>
        <Card className="bg-white border-l-4 border-l-green-500 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Presentes Hoy</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{stats.present}</div>
            <p className="text-xs text-muted-foreground">
              {stats.totalEmployees ? Math.round((stats.present / stats.totalEmployees) * 100) : 0}% del total
            </p>
          </CardContent>
        </Card>
        <Card className="bg-white border-l-4 border-l-yellow-500 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Llegadas Tarde</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{stats.late}</div>
            <p className="text-xs text-muted-foreground">Con retraso hoy</p>
          </CardContent>
        </Card>
        <Card className="bg-white border-l-4 border-l-red-500 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Ausentes</CardTitle>
            <XCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{stats.absent}</div>
            <p className="text-xs text-muted-foreground">Sin registro de entrada</p>
          </CardContent>
        </Card>
      </div>

      {/* Current User Status */}
      <Card className="border-t-4 border-t-slate-800 shadow-md">
        <CardHeader>
          <CardTitle>Mi Estado Hoy</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-6">
            <div className="flex-1 space-y-1">
              <div className="text-sm font-medium text-muted-foreground">Entrada</div>
              <div className="text-2xl font-bold font-mono">
                {todayRecord?.check_in ? format(new Date(todayRecord.check_in), "hh:mm a") : "--:--"}
              </div>
              {todayRecord?.check_in && (
                <div className="flex items-center text-xs text-green-600">
                  <MapPin className="mr-1 h-3 w-3" />
                  Registrado
                </div>
              )}
            </div>
            <div className="h-12 w-px bg-slate-200" />
            <div className="flex-1 space-y-1">
              <div className="text-sm font-medium text-muted-foreground">Salida</div>
              <div className="text-2xl font-bold font-mono">
                {todayRecord?.check_out ? format(new Date(todayRecord.check_out), "hh:mm a") : "--:--"}
              </div>
            </div>
            <div className="h-12 w-px bg-slate-200" />
            <div className="flex-1 space-y-1">
              <div className="text-sm font-medium text-muted-foreground">Estado</div>
              <div>
                {!todayRecord ? (
                  <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-800">
                    Pendiente
                  </span>
                ) : todayRecord.status === "late" ? (
                  <span className="inline-flex items-center rounded-full bg-yellow-100 px-2.5 py-0.5 text-xs font-medium text-yellow-800">
                    Tarde
                  </span>
                ) : (
                  <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                    A tiempo
                  </span>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
