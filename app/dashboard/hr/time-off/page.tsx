"use client"

import { useState, useEffect } from "react"
import { createBrowserClient } from "@supabase/ssr"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import {
  Plus,
  CalendarIcon,
  Clock,
  CheckCircle2,
  XCircle,
  Search,
  User,
  Plane,
  Heart,
  Baby,
  GraduationCap,
  Briefcase,
} from "lucide-react"
import { format, differenceInDays } from "date-fns"
import { es } from "date-fns/locale"

type TimeOffRequest = {
  id: string
  employee_id: string
  employee?: {
    first_name: string
    last_name: string
    department: string
    position: string
  }
  request_type: string
  start_date: string
  end_date: string
  total_days: number
  reason: string
  status: string
  reviewed_by: string
  reviewed_at: string
  review_notes: string
  created_at: string
}

type Employee = {
  id: string
  first_name: string
  last_name: string
  department: string
  position: string
}

const requestTypes = [
  { value: "vacation", label: "Vacaciones", icon: Plane, color: "bg-blue-500" },
  { value: "sick_leave", label: "Incapacidad", icon: Heart, color: "bg-red-500" },
  { value: "personal", label: "Personal", icon: User, color: "bg-purple-500" },
  { value: "maternity", label: "Maternidad", icon: Baby, color: "bg-pink-500" },
  { value: "paternity", label: "Paternidad", icon: Baby, color: "bg-cyan-500" },
  { value: "bereavement", label: "Calamidad", icon: Heart, color: "bg-gray-500" },
  { value: "study", label: "Estudio", icon: GraduationCap, color: "bg-yellow-500" },
  { value: "unpaid", label: "Sin Goce", icon: Briefcase, color: "bg-orange-500" },
]

const statuses = [
  { value: "pending", label: "Pendiente", color: "bg-yellow-500" },
  { value: "approved", label: "Aprobada", color: "bg-green-500" },
  { value: "rejected", label: "Rechazada", color: "bg-red-500" },
  { value: "cancelled", label: "Cancelada", color: "bg-gray-500" },
]

export default function TimeOffPage() {
  const [requests, setRequests] = useState<TimeOffRequest[]>([])
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)
  const [isNewRequestOpen, setIsNewRequestOpen] = useState(false)
  const [isReviewOpen, setIsReviewOpen] = useState(false)
  const [selectedRequest, setSelectedRequest] = useState<TimeOffRequest | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [filterType, setFilterType] = useState("all")
  const [reviewNotes, setReviewNotes] = useState("")
  const { toast } = useToast()

  const [newRequest, setNewRequest] = useState({
    employee_id: "",
    request_type: "vacation",
    start_date: "",
    end_date: "",
    reason: "",
  })

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    setLoading(true)
    try {
      const [requestsRes, employeesRes] = await Promise.all([
        supabase
          .from("time_off_requests")
          .select("*, employee:employees(first_name, last_name, department, position)")
          .order("created_at", { ascending: false }),
        supabase.from("employees").select("id, first_name, last_name, department, position").eq("status", "active"),
      ])

      if (requestsRes.data) setRequests(requestsRes.data)
      if (employeesRes.data) setEmployees(employeesRes.data)
    } catch (error) {
      console.error("Error loading data:", error)
    } finally {
      setLoading(false)
    }
  }

  async function handleCreateRequest() {
    try {
      const startDate = new Date(newRequest.start_date)
      const endDate = new Date(newRequest.end_date)
      const totalDays = differenceInDays(endDate, startDate) + 1

      if (totalDays < 1) {
        toast({
          title: "Error",
          description: "La fecha de fin debe ser posterior a la fecha de inicio",
          variant: "destructive",
        })
        return
      }

      const { error } = await supabase.from("time_off_requests").insert({
        employee_id: newRequest.employee_id,
        request_type: newRequest.request_type,
        start_date: newRequest.start_date,
        end_date: newRequest.end_date,
        total_days: totalDays,
        reason: newRequest.reason,
        status: "pending",
      })

      if (error) throw error

      toast({ title: "Solicitud creada", description: "La solicitud ha sido enviada para aprobación" })
      setIsNewRequestOpen(false)
      setNewRequest({ employee_id: "", request_type: "vacation", start_date: "", end_date: "", reason: "" })
      loadData()
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" })
    }
  }

  async function handleReviewRequest(status: "approved" | "rejected") {
    if (!selectedRequest) return

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      const { error } = await supabase
        .from("time_off_requests")
        .update({
          status,
          reviewed_by: user?.id,
          reviewed_at: new Date().toISOString(),
          review_notes: reviewNotes,
        })
        .eq("id", selectedRequest.id)

      if (error) throw error

      toast({
        title: status === "approved" ? "Solicitud aprobada" : "Solicitud rechazada",
        description: `La solicitud ha sido ${status === "approved" ? "aprobada" : "rechazada"}`,
      })
      setIsReviewOpen(false)
      setSelectedRequest(null)
      setReviewNotes("")
      loadData()
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" })
    }
  }

  // Stats
  const stats = {
    pending: requests.filter((r) => r.status === "pending").length,
    approved: requests.filter((r) => r.status === "approved").length,
    rejected: requests.filter((r) => r.status === "rejected").length,
    thisMonth: requests.filter((r) => {
      const date = new Date(r.start_date)
      const now = new Date()
      return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()
    }).length,
  }

  // Filter requests
  const filteredRequests = requests.filter((r) => {
    const matchesSearch =
      r.employee?.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.employee?.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.reason?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === "all" || r.status === filterStatus
    const matchesType = filterType === "all" || r.request_type === filterType
    return matchesSearch && matchesStatus && matchesType
  })

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Vacaciones y Permisos</h1>
          <p className="text-muted-foreground">Gestión de solicitudes de ausencia del personal</p>
        </div>
        <Dialog open={isNewRequestOpen} onOpenChange={setIsNewRequestOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Nueva Solicitud
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Nueva Solicitud de Permiso</DialogTitle>
              <DialogDescription>Registra una nueva solicitud de ausencia</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Empleado</Label>
                <Select
                  value={newRequest.employee_id}
                  onValueChange={(v) => setNewRequest((prev) => ({ ...prev, employee_id: v }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar empleado" />
                  </SelectTrigger>
                  <SelectContent>
                    {employees.map((emp) => (
                      <SelectItem key={emp.id} value={emp.id}>
                        {emp.first_name} {emp.last_name} - {emp.department}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Tipo de Solicitud</Label>
                <Select
                  value={newRequest.request_type}
                  onValueChange={(v) => setNewRequest((prev) => ({ ...prev, request_type: v }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {requestTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        <div className="flex items-center gap-2">
                          <type.icon className="h-4 w-4" />
                          {type.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Fecha Inicio</Label>
                  <Input
                    type="date"
                    value={newRequest.start_date}
                    onChange={(e) => setNewRequest((prev) => ({ ...prev, start_date: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Fecha Fin</Label>
                  <Input
                    type="date"
                    value={newRequest.end_date}
                    onChange={(e) => setNewRequest((prev) => ({ ...prev, end_date: e.target.value }))}
                  />
                </div>
              </div>
              {newRequest.start_date && newRequest.end_date && (
                <p className="text-sm text-muted-foreground">
                  Total: {differenceInDays(new Date(newRequest.end_date), new Date(newRequest.start_date)) + 1} días
                </p>
              )}
              <div className="space-y-2">
                <Label>Motivo</Label>
                <Textarea
                  value={newRequest.reason}
                  onChange={(e) => setNewRequest((prev) => ({ ...prev, reason: e.target.value }))}
                  placeholder="Describe el motivo de la solicitud..."
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsNewRequestOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={handleCreateRequest}>Enviar Solicitud</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setFilterStatus("pending")}>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-yellow-100 dark:bg-yellow-900/30">
                <Clock className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Pendientes</p>
                <p className="text-2xl font-bold">{stats.pending}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setFilterStatus("approved")}>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Aprobadas</p>
                <p className="text-2xl font-bold">{stats.approved}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setFilterStatus("rejected")}>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-red-100 dark:bg-red-900/30">
                <XCircle className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Rechazadas</p>
                <p className="text-2xl font-bold">{stats.rejected}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                <CalendarIcon className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Este Mes</p>
                <p className="text-2xl font-bold">{stats.thisMonth}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por empleado o motivo..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            {statuses.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            {requestTypes.map((t) => (
              <SelectItem key={t.value} value={t.value}>
                {t.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Requests Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Empleado</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Fechas</TableHead>
                <TableHead className="text-center">Días</TableHead>
                <TableHead>Motivo</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="w-[100px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    Cargando solicitudes...
                  </TableCell>
                </TableRow>
              ) : filteredRequests.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No hay solicitudes
                  </TableCell>
                </TableRow>
              ) : (
                filteredRequests.map((request) => {
                  const typeInfo = requestTypes.find((t) => t.value === request.request_type)
                  const statusInfo = statuses.find((s) => s.value === request.status)
                  const TypeIcon = typeInfo?.icon || User

                  return (
                    <TableRow key={request.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">
                            {request.employee?.first_name} {request.employee?.last_name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {request.employee?.department} · {request.employee?.position}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <TypeIcon className="h-4 w-4 text-muted-foreground" />
                          <span>{typeInfo?.label || request.request_type}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <p>{format(new Date(request.start_date), "dd MMM yyyy", { locale: es })}</p>
                          <p className="text-muted-foreground">
                            al {format(new Date(request.end_date), "dd MMM yyyy", { locale: es })}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="outline">{request.total_days}</Badge>
                      </TableCell>
                      <TableCell className="max-w-[200px] truncate">{request.reason || "-"}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={`${statusInfo?.color} text-white`}>
                          {statusInfo?.label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {request.status === "pending" && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSelectedRequest(request)
                              setIsReviewOpen(true)
                            }}
                          >
                            Revisar
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Review Dialog */}
      <Dialog open={isReviewOpen} onOpenChange={setIsReviewOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Revisar Solicitud</DialogTitle>
            <DialogDescription>
              {selectedRequest?.employee?.first_name} {selectedRequest?.employee?.last_name} -
              {requestTypes.find((t) => t.value === selectedRequest?.request_type)?.label}
            </DialogDescription>
          </DialogHeader>
          {selectedRequest && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Fecha Inicio</p>
                  <p className="font-medium">{format(new Date(selectedRequest.start_date), "dd/MM/yyyy")}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Fecha Fin</p>
                  <p className="font-medium">{format(new Date(selectedRequest.end_date), "dd/MM/yyyy")}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Total Días</p>
                  <p className="font-medium">{selectedRequest.total_days}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Departamento</p>
                  <p className="font-medium">{selectedRequest.employee?.department}</p>
                </div>
              </div>
              <div>
                <p className="text-muted-foreground text-sm mb-1">Motivo</p>
                <p className="p-3 bg-muted rounded-lg text-sm">{selectedRequest.reason || "Sin motivo especificado"}</p>
              </div>
              <div className="space-y-2">
                <Label>Notas de Revisión</Label>
                <Textarea
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  placeholder="Comentarios opcionales..."
                  rows={3}
                />
              </div>
            </div>
          )}
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setIsReviewOpen(false)}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={() => handleReviewRequest("rejected")}>
              <XCircle className="h-4 w-4 mr-2" />
              Rechazar
            </Button>
            <Button onClick={() => handleReviewRequest("approved")}>
              <CheckCircle2 className="h-4 w-4 mr-2" />
              Aprobar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
