"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { CalendarIcon, Download } from "lucide-react"
import { cn } from "@/lib/utils"
import { AttendanceRecordsTable } from "@/components/attendance/attendance-records-table"
import { toast } from "sonner"

export default function AttendanceRecordsPage() {
  const [date, setDate] = useState<Date | undefined>(new Date())
  const [records, setRecords] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [employees, setEmployees] = useState<any[]>([])
  const [selectedEmployee, setSelectedEmployee] = useState<string>("all")
  const [isAdmin, setIsAdmin] = useState(false)

  const supabase = createClient()

  useEffect(() => {
    checkPermission()
    loadEmployees()
  }, [])

  useEffect(() => {
    loadRecords()
  }, [date, selectedEmployee])

  const checkPermission = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    // Check if user has HR admin permission
    const { data: permissions } = await supabase
      .from("user_permissions")
      .select("permissions(module)")
      .eq("user_id", user.id)

    const hasHrPermission = permissions?.some((p: any) => p.permissions?.module === "hr")
    setIsAdmin(!!hasHrPermission)
  }

  const loadEmployees = async () => {
    const { data } = await supabase
      .from("employees")
      .select("id, first_name, last_name")
      .eq("status", "active")
      .order("first_name")

    if (data) setEmployees(data)
  }

  const loadRecords = async () => {
    setLoading(true)
    try {
      let query = supabase
        .from("attendance_records")
        .select(`
          *,
          employees (
            first_name,
            last_name,
            employee_code
          )
        `)
        .order("date", { ascending: false })
        .order("check_in", { ascending: false })

      if (date) {
        query = query.eq("date", date.toISOString().split("T")[0])
      }

      if (selectedEmployee !== "all") {
        query = query.eq("employee_id", selectedEmployee)
      } else if (!isAdmin) {
        // If not admin, only show own records
        const {
          data: { user },
        } = await supabase.auth.getUser()
        if (user) {
          const { data: emp } = await supabase.from("employees").select("id").eq("email", user.email).single()
          if (emp) {
            query = query.eq("employee_id", emp.id)
          }
        }
      }

      const { data, error } = await query

      if (error) throw error
      setRecords(data || [])
    } catch (error) {
      console.error("Error loading records:", error)
      toast.error("Error al cargar el historial")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Historial de Asistencia</h1>
          <p className="text-muted-foreground">Consulta y descarga los registros de entrada y salida.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Exportar
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row gap-4 justify-between">
            <CardTitle>Filtros</CardTitle>
            <div className="flex flex-col md:flex-row gap-2">
              {isAdmin && (
                <Select value={selectedEmployee} onValueChange={setSelectedEmployee}>
                  <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder="Empleado" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos los empleados</SelectItem>
                    {employees.map((emp) => (
                      <SelectItem key={emp.id} value={emp.id}>
                        {emp.first_name} {emp.last_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}

              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={"outline"}
                    className={cn("w-[240px] justify-start text-left font-normal", !date && "text-muted-foreground")}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, "PPP", { locale: es }) : <span>Seleccionar fecha</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="end">
                  <Calendar mode="single" selected={date} onSelect={setDate} initialFocus />
                </PopoverContent>
              </Popover>

              <Button
                variant="ghost"
                onClick={() => {
                  setDate(undefined)
                  setSelectedEmployee("all")
                }}
              >
                Limpiar
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <AttendanceRecordsTable records={records} loading={loading} />
        </CardContent>
      </Card>
    </div>
  )
}
