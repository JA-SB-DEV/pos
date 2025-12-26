"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { createBrowserClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  User,
  FileText,
  Calendar,
  CreditCard,
  LogOut,
  DollarSign,
  Clock,
  Download,
  Plus,
  MapPin,
  CheckCircle,
} from "lucide-react"
import { useCurrency } from "@/lib/contexts/currency-context"
import { toast } from "sonner"
import { format } from "date-fns"
import { es } from "date-fns/locale"

export default function EmployeePortal() {
  const [employee, setEmployee] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [payrolls, setPayrolls] = useState<any[]>([])
  const [loans, setLoans] = useState<any[]>([])
  const [attendance, setAttendance] = useState<any[]>([])
  const [timeOffRequests, setTimeOffRequests] = useState<any[]>([])
  const [todayAttendance, setTodayAttendance] = useState<any>(null)
  const [checkingIn, setCheckingIn] = useState(false)
  const [submittingRequest, setSubmittingRequest] = useState(false)
  const [requestDialogOpen, setRequestDialogOpen] = useState(false)
  const [supabase, setSupabase] = useState<any>(null)

  // Form states for time off request
  const [requestType, setRequestType] = useState("")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [reason, setReason] = useState("")

  const router = useRouter()
  const { formatCurrency } = useCurrency()

  useEffect(() => {
    const client = createBrowserClient()
    if (client) {
      setSupabase(client)
    }
  }, [])

  useEffect(() => {
    if (supabase) {
      loadEmployeeData()
    }
  }, [supabase])

  async function loadEmployeeData() {
    if (!supabase) return

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        router.push("/employee-portal/login")
        return
      }

      // Cargar datos del empleado
      const { data: employeeData, error: empError } = await supabase
        .from("employees")
        .select("*")
        .eq("email", user.email)
        .single()

      if (empError || !employeeData) {
        console.error("[v0] Error loading employee:", empError)
        router.push("/employee-portal/login")
        return
      }

      setEmployee(employeeData)

      // Cargar datos en paralelo
      const today = new Date().toISOString().split("T")[0]
      const firstDayOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split("T")[0]

      const [payrollRes, loansRes, attendanceRes, timeOffRes, todayAttRes] = await Promise.all([
        supabase
          .from("payroll")
          .select(`*, payroll_periods:period_id(period_name, start_date, end_date)`)
          .eq("employee_id", employeeData.id)
          .order("created_at", { ascending: false })
          .limit(10),
        supabase
          .from("employee_loans")
          .select("*")
          .eq("employee_id", employeeData.id)
          .order("created_at", { ascending: false }),
        supabase
          .from("attendance_records")
          .select("*")
          .eq("employee_id", employeeData.id)
          .gte("date", firstDayOfMonth)
          .order("date", { ascending: false }),
        supabase
          .from("time_off_requests")
          .select("*")
          .eq("employee_id", employeeData.id)
          .order("created_at", { ascending: false }),
        supabase
          .from("attendance_records")
          .select("*")
          .eq("employee_id", employeeData.id)
          .eq("date", today)
          .maybeSingle(),
      ])

      setPayrolls(payrollRes.data || [])
      setLoans(loansRes.data || [])
      setAttendance(attendanceRes.data || [])
      setTimeOffRequests(timeOffRes.data || [])
      setTodayAttendance(todayAttRes.data)
      setLoading(false)
    } catch (error) {
      console.error("[v0] Error loading employee data:", error)
      setLoading(false)
    }
  }

  async function handleCheckIn() {
    if (!supabase || !employee) return
    setCheckingIn(true)

    try {
      // Obtener ubicación
      let latitude = null
      let longitude = null

      if (navigator.geolocation) {
        try {
          const position = await new Promise<GeolocationPosition>((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 10000 })
          })
          latitude = position.coords.latitude
          longitude = position.coords.longitude
        } catch (geoError) {
          console.warn("[v0] Geolocation not available:", geoError)
        }
      }

      const now = new Date()
      const today = now.toISOString().split("T")[0]

      if (todayAttendance && !todayAttendance.check_out) {
        // Check out
        const { error } = await supabase
          .from("attendance_records")
          .update({
            check_out: now.toISOString(),
            check_out_latitude: latitude,
            check_out_longitude: longitude,
            status: "present",
            updated_at: now.toISOString(),
          })
          .eq("id", todayAttendance.id)

        if (error) throw error
        toast.success("Salida registrada correctamente")
      } else {
        // Check in
        const { error } = await supabase.from("attendance_records").insert({
          employee_id: employee.id,
          date: today,
          check_in: now.toISOString(),
          check_in_latitude: latitude,
          check_in_longitude: longitude,
          status: "present",
        })

        if (error) throw error
        toast.success("Entrada registrada correctamente")
      }

      loadEmployeeData()
    } catch (error: any) {
      console.error("[v0] Error registering attendance:", error)
      toast.error(error.message || "Error al registrar asistencia")
    } finally {
      setCheckingIn(false)
    }
  }

  async function handleSubmitTimeOffRequest() {
    if (!supabase || !employee) return
    if (!requestType || !startDate || !endDate) {
      toast.error("Completa todos los campos requeridos")
      return
    }

    setSubmittingRequest(true)

    try {
      const start = new Date(startDate)
      const end = new Date(endDate)
      const totalDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1

      const { error } = await supabase.from("time_off_requests").insert({
        employee_id: employee.id,
        request_type: requestType,
        start_date: startDate,
        end_date: endDate,
        total_days: totalDays,
        reason: reason || null,
        status: "pending",
      })

      if (error) throw error

      toast.success("Solicitud enviada correctamente")
      setRequestDialogOpen(false)
      setRequestType("")
      setStartDate("")
      setEndDate("")
      setReason("")
      loadEmployeeData()
    } catch (error: any) {
      console.error("[v0] Error submitting request:", error)
      toast.error(error.message || "Error al enviar solicitud")
    } finally {
      setSubmittingRequest(false)
    }
  }

  async function handleLogout() {
    if (supabase) {
      await supabase.auth.signOut()
    }
    router.push("/employee-portal/login")
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Cargando tu información...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center">
                <User className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold">Portal de Empleados</h1>
                <p className="text-sm text-muted-foreground">
                  {employee?.first_name} {employee?.last_name} - {employee?.position}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {/* Attendance Button */}
              <Button
                onClick={handleCheckIn}
                disabled={checkingIn}
                variant={todayAttendance && !todayAttendance.check_out ? "destructive" : "default"}
                className="gap-2"
              >
                {checkingIn ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current" />
                ) : (
                  <Clock className="h-4 w-4" />
                )}
                {todayAttendance && !todayAttendance.check_out ? "Registrar Salida" : "Registrar Entrada"}
              </Button>
              <Button variant="outline" onClick={handleLogout} className="gap-2 bg-transparent">
                <LogOut className="h-4 w-4" />
                Salir
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        {/* Today's Attendance Status */}
        {todayAttendance && (
          <Card className="mb-6 border-primary/20 bg-primary/5">
            <CardContent className="py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">Asistencia de Hoy</p>
                    <p className="text-sm text-muted-foreground">
                      Entrada: {format(new Date(todayAttendance.check_in), "HH:mm", { locale: es })}
                      {todayAttendance.check_out && (
                        <> | Salida: {format(new Date(todayAttendance.check_out), "HH:mm", { locale: es })}</>
                      )}
                    </p>
                  </div>
                </div>
                {todayAttendance.check_in_latitude && (
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    Ubicación registrada
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Salario Base</CardTitle>
              <DollarSign className="h-5 w-5 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(employee?.salary || 0)}</div>
              <p className="text-xs text-muted-foreground mt-1">Mensual</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Préstamos Activos</CardTitle>
              <CreditCard className="h-5 w-5 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{loans.filter((l) => l.status === "active").length}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {formatCurrency(
                  loans.filter((l) => l.status === "active").reduce((sum, l) => sum + (l.remaining_amount || 0), 0),
                )}{" "}
                pendiente
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Asistencia Este Mes</CardTitle>
              <Clock className="h-5 w-5 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{attendance.filter((a) => a.status === "present").length}</div>
              <p className="text-xs text-muted-foreground mt-1">{attendance.length} días registrados</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Permisos Pendientes</CardTitle>
              <Calendar className="h-5 w-5 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{timeOffRequests.filter((r) => r.status === "pending").length}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {timeOffRequests.filter((r) => r.status === "approved").length} aprobados
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Tabs */}
        <Tabs defaultValue="payroll" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 h-auto p-1">
            <TabsTrigger value="payroll" className="gap-2 py-3">
              <FileText className="h-4 w-4" />
              Nómina
            </TabsTrigger>
            <TabsTrigger value="attendance" className="gap-2 py-3">
              <Clock className="h-4 w-4" />
              Asistencia
            </TabsTrigger>
            <TabsTrigger value="timeoff" className="gap-2 py-3">
              <Calendar className="h-4 w-4" />
              Permisos
            </TabsTrigger>
            <TabsTrigger value="loans" className="gap-2 py-3">
              <CreditCard className="h-4 w-4" />
              Préstamos
            </TabsTrigger>
          </TabsList>

          {/* Payroll Tab */}
          <TabsContent value="payroll" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Recibos de Nómina</CardTitle>
                <CardDescription>Consulta y descarga tus recibos de pago</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {payrolls.length === 0 ? (
                    <div className="text-center py-8">
                      <FileText className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
                      <p className="text-muted-foreground">No hay recibos de nómina disponibles</p>
                    </div>
                  ) : (
                    payrolls.map((payroll) => (
                      <div
                        key={payroll.id}
                        className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            <FileText className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <p className="font-medium">{payroll.payroll_periods?.period_name || "Período de Pago"}</p>
                            <p className="text-sm text-muted-foreground">
                              {payroll.payroll_periods?.start_date &&
                                format(new Date(payroll.payroll_periods.start_date), "dd MMM", { locale: es })}{" "}
                              -{" "}
                              {payroll.payroll_periods?.end_date &&
                                format(new Date(payroll.payroll_periods.end_date), "dd MMM yyyy", { locale: es })}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="font-bold text-green-600">{formatCurrency(payroll.net_salary)}</p>
                            <p className="text-xs text-muted-foreground">Neto a pagar</p>
                          </div>
                          <Button variant="outline" size="sm" className="gap-2 bg-transparent">
                            <Download className="h-4 w-4" />
                            PDF
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Attendance Tab */}
          <TabsContent value="attendance" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Historial de Asistencia</CardTitle>
                <CardDescription>Registro de asistencia del mes actual</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {attendance.length === 0 ? (
                    <div className="text-center py-8">
                      <Clock className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
                      <p className="text-muted-foreground">No hay registros de asistencia este mes</p>
                    </div>
                  ) : (
                    attendance.map((record) => (
                      <div key={record.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-3 h-3 rounded-full ${
                              record.status === "present"
                                ? "bg-green-500"
                                : record.status === "absent"
                                  ? "bg-red-500"
                                  : "bg-yellow-500"
                            }`}
                          />
                          <div>
                            <p className="font-medium">
                              {format(new Date(record.date), "EEEE, dd MMMM", { locale: es })}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {record.check_in && format(new Date(record.check_in), "HH:mm", { locale: es })}
                              {record.check_out && (
                                <> - {format(new Date(record.check_out), "HH:mm", { locale: es })}</>
                              )}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium capitalize">
                            {record.status === "present"
                              ? "Presente"
                              : record.status === "absent"
                                ? "Ausente"
                                : record.status}
                          </p>
                          {record.worked_hours && (
                            <p className="text-xs text-muted-foreground">{record.worked_hours.toFixed(1)} horas</p>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Time Off Tab */}
          <TabsContent value="timeoff" className="space-y-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Solicitudes de Permisos</CardTitle>
                  <CardDescription>Gestiona tus vacaciones y permisos</CardDescription>
                </div>
                <Dialog open={requestDialogOpen} onOpenChange={setRequestDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="gap-2">
                      <Plus className="h-4 w-4" />
                      Nueva Solicitud
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Nueva Solicitud de Permiso</DialogTitle>
                      <DialogDescription>Completa los datos para solicitar un permiso o vacaciones</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label>Tipo de Solicitud *</Label>
                        <Select value={requestType} onValueChange={setRequestType}>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecciona el tipo" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="vacation">Vacaciones</SelectItem>
                            <SelectItem value="sick_leave">Incapacidad</SelectItem>
                            <SelectItem value="personal">Permiso Personal</SelectItem>
                            <SelectItem value="bereavement">Calamidad Doméstica</SelectItem>
                            <SelectItem value="maternity">Licencia de Maternidad</SelectItem>
                            <SelectItem value="paternity">Licencia de Paternidad</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Fecha Inicio *</Label>
                          <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                        </div>
                        <div className="space-y-2">
                          <Label>Fecha Fin *</Label>
                          <Input
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            min={startDate}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Motivo / Observaciones</Label>
                        <Textarea
                          value={reason}
                          onChange={(e) => setReason(e.target.value)}
                          placeholder="Describe el motivo de tu solicitud..."
                          rows={3}
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setRequestDialogOpen(false)}>
                        Cancelar
                      </Button>
                      <Button onClick={handleSubmitTimeOffRequest} disabled={submittingRequest}>
                        {submittingRequest ? "Enviando..." : "Enviar Solicitud"}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {timeOffRequests.length === 0 ? (
                    <div className="text-center py-8">
                      <Calendar className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
                      <p className="text-muted-foreground">No has solicitado permisos aún</p>
                    </div>
                  ) : (
                    timeOffRequests.map((request) => (
                      <div key={request.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <p className="font-medium capitalize">
                            {request.request_type === "vacation"
                              ? "Vacaciones"
                              : request.request_type === "sick_leave"
                                ? "Incapacidad"
                                : request.request_type === "personal"
                                  ? "Permiso Personal"
                                  : request.request_type === "bereavement"
                                    ? "Calamidad Doméstica"
                                    : request.request_type === "maternity"
                                      ? "Licencia Maternidad"
                                      : request.request_type === "paternity"
                                        ? "Licencia Paternidad"
                                        : request.request_type.replace("_", " ")}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {format(new Date(request.start_date), "dd MMM", { locale: es })} -{" "}
                            {format(new Date(request.end_date), "dd MMM yyyy", { locale: es })} ({request.total_days}{" "}
                            días)
                          </p>
                          {request.reason && (
                            <p className="text-sm text-muted-foreground mt-1 line-clamp-1">{request.reason}</p>
                          )}
                        </div>
                        <div className="text-right">
                          <span
                            className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                              request.status === "approved"
                                ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                                : request.status === "rejected"
                                  ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                                  : request.status === "pending"
                                    ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
                                    : "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400"
                            }`}
                          >
                            {request.status === "approved"
                              ? "Aprobado"
                              : request.status === "rejected"
                                ? "Rechazado"
                                : request.status === "pending"
                                  ? "Pendiente"
                                  : "Cancelado"}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Loans Tab */}
          <TabsContent value="loans" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Mis Préstamos</CardTitle>
                <CardDescription>Estado de tus préstamos y cuotas pendientes</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {loans.length === 0 ? (
                    <div className="text-center py-8">
                      <CreditCard className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
                      <p className="text-muted-foreground">No tienes préstamos registrados</p>
                    </div>
                  ) : (
                    loans.map((loan) => (
                      <div key={loan.id} className="border rounded-lg p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">{loan.loan_number}</p>
                            <p className="text-sm text-muted-foreground capitalize">
                              {loan.loan_type === "personal"
                                ? "Préstamo Personal"
                                : loan.loan_type === "advance"
                                  ? "Anticipo de Nómina"
                                  : loan.loan_type === "emergency"
                                    ? "Préstamo de Emergencia"
                                    : loan.loan_type.replace("_", " ")}
                            </p>
                          </div>
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-medium ${
                              loan.status === "active"
                                ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400"
                                : "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                            }`}
                          >
                            {loan.status === "active" ? "Activo" : "Pagado"}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground">Monto Total</p>
                            <p className="font-medium">{formatCurrency(loan.total_amount)}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Saldo Pendiente</p>
                            <p className="font-medium text-orange-600">{formatCurrency(loan.remaining_amount)}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Cuotas Pagadas</p>
                            <p className="font-medium">
                              {loan.paid_installments} / {loan.total_installments}
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Cuota Mensual</p>
                            <p className="font-medium">{formatCurrency(loan.installment_amount)}</p>
                          </div>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div
                            className="bg-primary h-2 rounded-full transition-all"
                            style={{
                              width: `${(loan.paid_installments / loan.total_installments) * 100}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
