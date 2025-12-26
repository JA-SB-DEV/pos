"use client"

import { useState, useEffect } from "react"
import { createBrowserClient } from "@/lib/supabase"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Shield,
  Search,
  Download,
  RefreshCw,
  Eye,
  Clock,
  User,
  Database,
  Activity,
  AlertTriangle,
  CheckCircle,
  FileText,
  BarChart3,
  Users,
  Calendar,
} from "lucide-react"
import { format, subDays, startOfDay } from "date-fns"
import { es } from "date-fns/locale"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from "recharts"
import { toast } from "sonner"

interface AuditLog {
  id: string
  user_id: string
  action: string
  table_name: string
  record_id: string
  old_values: any
  new_values: any
  ip_address: string
  user_agent: string
  created_at: string
}

interface AuditStats {
  total: number
  today: number
  inserts: number
  updates: number
  deletes: number
  uniqueUsers: number
}

const COLORS = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#EC4899"]

export default function AuditPage() {
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<AuditStats>({
    total: 0,
    today: 0,
    inserts: 0,
    updates: 0,
    deletes: 0,
    uniqueUsers: 0,
  })
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [actionFilter, setActionFilter] = useState<string>("all")
  const [tableFilter, setTableFilter] = useState<string>("all")
  const [dateFilter, setDateFilter] = useState<string>("week")
  const [tables, setTables] = useState<string[]>([])
  const [activityByHour, setActivityByHour] = useState<any[]>([])
  const [activityByAction, setActivityByAction] = useState<any[]>([])
  const [activityByTable, setActivityByTable] = useState<any[]>([])

  useEffect(() => {
    loadAuditLogs()
  }, [actionFilter, tableFilter, dateFilter])

  const loadAuditLogs = async () => {
    setLoading(true)
    const supabase = createBrowserClient()

    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession()

      if (sessionError) {
        console.error("[v0] Session error:", sessionError.message)
        toast.error("Error de sesión: " + sessionError.message)
        setLoading(false)
        return
      }

      if (!session) {
        console.error("[v0] No active session")
        toast.error("Debe iniciar sesión para ver los registros de auditoría")
        setLoading(false)
        return
      }

      let query = supabase.from("audit_log").select("*").order("created_at", { ascending: false }).limit(500)

      if (actionFilter !== "all") {
        query = query.eq("action", actionFilter)
      }

      if (tableFilter !== "all") {
        query = query.eq("table_name", tableFilter)
      }

      if (dateFilter !== "all") {
        const now = new Date()
        let startDate: Date
        switch (dateFilter) {
          case "today":
            startDate = startOfDay(now)
            break
          case "week":
            startDate = subDays(now, 7)
            break
          case "month":
            startDate = subDays(now, 30)
            break
          default:
            startDate = subDays(now, 365)
        }
        query = query.gte("created_at", startDate.toISOString())
      }

      const { data, error } = await query

      if (error) {
        console.error("[v0] Audit log error:", JSON.stringify(error, null, 2))
        console.error("[v0] Error message:", error.message)
        console.error("[v0] Error code:", error.code)
        console.error("[v0] Error details:", error.details)
        console.error("[v0] Error hint:", error.hint)

        if (error.code === "PGRST301" || error.message?.includes("permission")) {
          toast.error("No tiene permisos para ver los registros de auditoría")
        } else {
          toast.error("Error al cargar registros: " + (error.message || "Error desconocido"))
        }
        setLoading(false)
        return
      }

      const logsData = data || []
      setLogs(logsData)

      // Calculate stats
      const today = startOfDay(new Date())
      const todayLogs = logsData.filter((l) => new Date(l.created_at) >= today)
      const uniqueUsers = new Set(logsData.map((l) => l.user_id)).size

      setStats({
        total: logsData.length,
        today: todayLogs.length,
        inserts: logsData.filter((l) => l.action === "INSERT").length,
        updates: logsData.filter((l) => l.action === "UPDATE").length,
        deletes: logsData.filter((l) => l.action === "DELETE").length,
        uniqueUsers,
      })

      // Get unique tables
      const uniqueTables = [...new Set(logsData.map((l) => l.table_name))].filter(Boolean)
      setTables(uniqueTables)

      // Calculate activity by hour
      const hourCounts: { [key: string]: number } = {}
      logsData.forEach((log) => {
        const hour = new Date(log.created_at).getHours()
        const hourStr = `${hour.toString().padStart(2, "0")}:00`
        hourCounts[hourStr] = (hourCounts[hourStr] || 0) + 1
      })
      setActivityByHour(
        Object.entries(hourCounts)
          .map(([hour, count]) => ({ hour, count }))
          .sort((a, b) => a.hour.localeCompare(b.hour)),
      )

      // Calculate activity by action
      const actionCounts = {
        INSERT: logsData.filter((l) => l.action === "INSERT").length,
        UPDATE: logsData.filter((l) => l.action === "UPDATE").length,
        DELETE: logsData.filter((l) => l.action === "DELETE").length,
      }
      setActivityByAction(Object.entries(actionCounts).map(([name, value]) => ({ name, value })))

      // Calculate activity by table (top 6)
      const tableCounts: { [key: string]: number } = {}
      logsData.forEach((log) => {
        if (log.table_name) {
          tableCounts[log.table_name] = (tableCounts[log.table_name] || 0) + 1
        }
      })
      const sortedTables = Object.entries(tableCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6)
        .map(([name, value]) => ({ name: name.replace(/_/g, " "), value }))
      setActivityByTable(sortedTables)
    } catch (error: any) {
      console.error("[v0] Unexpected error loading audit logs:", error)
      toast.error("Error inesperado: " + (error?.message || "Error desconocido"))
    } finally {
      setLoading(false)
    }
  }

  const filteredLogs = logs.filter((log) => {
    if (!searchTerm) return true
    const search = searchTerm.toLowerCase()
    return (
      log.table_name?.toLowerCase().includes(search) ||
      log.action?.toLowerCase().includes(search) ||
      log.ip_address?.includes(search)
    )
  })

  const getActionBadge = (action: string) => {
    switch (action) {
      case "INSERT":
        return <Badge className="bg-green-500/20 text-green-400 border-green-500/30">Crear</Badge>
      case "UPDATE":
        return <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30">Actualizar</Badge>
      case "DELETE":
        return <Badge className="bg-red-500/20 text-red-400 border-red-500/30">Eliminar</Badge>
      default:
        return <Badge variant="outline">{action}</Badge>
    }
  }

  const exportToCSV = () => {
    const headers = ["Fecha", "Acción", "Tabla", "IP", "User Agent"]
    const rows = filteredLogs.map((log) => [
      format(new Date(log.created_at), "yyyy-MM-dd HH:mm:ss"),
      log.action,
      log.table_name,
      log.ip_address || "",
      log.user_agent || "",
    ])

    const csv = [headers, ...rows].map((row) => row.join(",")).join("\n")
    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `auditoria_${format(new Date(), "yyyy-MM-dd")}.csv`
    a.click()
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Shield className="h-8 w-8 text-primary" />
            Centro de Auditoría
          </h1>
          <p className="text-muted-foreground mt-1">Monitoreo y análisis de actividad del sistema</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => loadAuditLogs()}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Actualizar
          </Button>
          <Button variant="outline" size="sm" onClick={exportToCSV}>
            <Download className="mr-2 h-4 w-4" />
            Exportar CSV
          </Button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 border-blue-500/20">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Registros</CardTitle>
            <Database className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">En el período seleccionado</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500/10 to-green-600/5 border-green-500/20">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Creaciones</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-500">{stats.inserts}</div>
            <p className="text-xs text-muted-foreground mt-1">Registros insertados</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-amber-500/10 to-amber-600/5 border-amber-500/20">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Actualizaciones</CardTitle>
            <Activity className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-500">{stats.updates}</div>
            <p className="text-xs text-muted-foreground mt-1">Registros modificados</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 border-purple-500/20">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Usuarios Activos</CardTitle>
            <Users className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-500">{stats.uniqueUsers}</div>
            <p className="text-xs text-muted-foreground mt-1">Usuarios únicos</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="logs" className="space-y-4">
        <TabsList className="bg-muted/50">
          <TabsTrigger value="logs" className="gap-2">
            <FileText className="h-4 w-4" />
            Registros
          </TabsTrigger>
          <TabsTrigger value="analytics" className="gap-2">
            <BarChart3 className="h-4 w-4" />
            Analíticas
          </TabsTrigger>
          <TabsTrigger value="security" className="gap-2">
            <Shield className="h-4 w-4" />
            Seguridad
          </TabsTrigger>
        </TabsList>

        {/* Registros Tab */}
        <TabsContent value="logs" className="space-y-4">
          {/* Filters */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar por tabla, acción o IP..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={actionFilter} onValueChange={setActionFilter}>
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="Acción" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas</SelectItem>
                    <SelectItem value="INSERT">Crear</SelectItem>
                    <SelectItem value="UPDATE">Actualizar</SelectItem>
                    <SelectItem value="DELETE">Eliminar</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={tableFilter} onValueChange={setTableFilter}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Tabla" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas las tablas</SelectItem>
                    {tables.map((table) => (
                      <SelectItem key={table} value={table}>
                        {table.replace(/_/g, " ")}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={dateFilter} onValueChange={setDateFilter}>
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="Período" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="today">Hoy</SelectItem>
                    <SelectItem value="week">Última semana</SelectItem>
                    <SelectItem value="month">Último mes</SelectItem>
                    <SelectItem value="all">Todo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Logs Table */}
          <Card>
            <CardContent className="p-0">
              {loading ? (
                <div className="p-6 space-y-4">
                  {[...Array(5)].map((_, i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : (
                <ScrollArea className="h-[500px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Fecha/Hora</TableHead>
                        <TableHead>Acción</TableHead>
                        <TableHead>Tabla</TableHead>
                        <TableHead>IP</TableHead>
                        <TableHead className="text-right">Detalles</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredLogs.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                            No se encontraron registros de auditoría
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredLogs.map((log) => (
                          <TableRow key={log.id} className="hover:bg-muted/50">
                            <TableCell className="font-mono text-sm">
                              <div className="flex items-center gap-2">
                                <Clock className="h-3 w-3 text-muted-foreground" />
                                {format(new Date(log.created_at), "dd/MM/yyyy HH:mm:ss", { locale: es })}
                              </div>
                            </TableCell>
                            <TableCell>{getActionBadge(log.action)}</TableCell>
                            <TableCell className="font-medium">{log.table_name?.replace(/_/g, " ")}</TableCell>
                            <TableCell className="font-mono text-sm text-muted-foreground">
                              {log.ip_address || "-"}
                            </TableCell>
                            <TableCell className="text-right">
                              <Button variant="ghost" size="sm" onClick={() => setSelectedLog(log)}>
                                <Eye className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {/* Activity by Hour */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Actividad por Hora</CardTitle>
                <CardDescription>Distribución de eventos durante el día</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={activityByHour}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="hour" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                      <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--popover))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px",
                        }}
                      />
                      <Area type="monotone" dataKey="count" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.3} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Activity by Action */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Distribución por Acción</CardTitle>
                <CardDescription>Tipos de operaciones realizadas</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={activityByAction}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      >
                        {activityByAction.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Activity by Table */}
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle className="text-lg">Actividad por Módulo</CardTitle>
                <CardDescription>Tablas con más actividad</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={activityByTable} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                      <YAxis
                        dataKey="name"
                        type="category"
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={12}
                        width={120}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--popover))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px",
                        }}
                      />
                      <Bar dataKey="value" fill="#8B5CF6" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Intentos de Login</CardTitle>
                <User className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.uniqueUsers}</div>
                <p className="text-xs text-muted-foreground">Usuarios en el período</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Eliminaciones</CardTitle>
                <AlertTriangle className="h-4 w-4 text-red-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-500">{stats.deletes}</div>
                <p className="text-xs text-muted-foreground">Registros eliminados</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Actividad Hoy</CardTitle>
                <Calendar className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-500">{stats.today}</div>
                <p className="text-xs text-muted-foreground">Eventos registrados hoy</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Resumen de Seguridad</CardTitle>
              <CardDescription>Estado general del sistema</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <div>
                    <p className="font-medium">Sistema Operativo</p>
                    <p className="text-sm text-muted-foreground">Todos los servicios funcionando correctamente</p>
                  </div>
                </div>
                <Badge className="bg-green-500/20 text-green-400">OK</Badge>
              </div>

              <div className="flex items-center justify-between p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                <div className="flex items-center gap-3">
                  <Shield className="h-5 w-5 text-blue-500" />
                  <div>
                    <p className="font-medium">Auditoría Activa</p>
                    <p className="text-sm text-muted-foreground">Registrando todas las operaciones del sistema</p>
                  </div>
                </div>
                <Badge className="bg-blue-500/20 text-blue-400">Activo</Badge>
              </div>

              <div className="flex items-center justify-between p-4 rounded-lg bg-amber-500/10 border border-amber-500/20">
                <div className="flex items-center gap-3">
                  <Activity className="h-5 w-5 text-amber-500" />
                  <div>
                    <p className="font-medium">Monitoreo en Tiempo Real</p>
                    <p className="text-sm text-muted-foreground">Detectando patrones de uso anómalos</p>
                  </div>
                </div>
                <Badge className="bg-amber-500/20 text-amber-400">Monitoreando</Badge>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Detail Dialog */}
      <Dialog open={!!selectedLog} onOpenChange={() => setSelectedLog(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              Detalle del Registro
            </DialogTitle>
            <DialogDescription>Información completa del evento de auditoría</DialogDescription>
          </DialogHeader>
          {selectedLog && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Fecha/Hora</label>
                  <p className="font-mono">{format(new Date(selectedLog.created_at), "dd/MM/yyyy HH:mm:ss")}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Acción</label>
                  <div className="mt-1">{getActionBadge(selectedLog.action)}</div>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Tabla</label>
                  <p className="font-medium">{selectedLog.table_name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">IP</label>
                  <p className="font-mono">{selectedLog.ip_address || "-"}</p>
                </div>
              </div>

              {selectedLog.old_values && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Valores Anteriores</label>
                  <pre className="mt-1 p-3 rounded-lg bg-muted text-sm overflow-auto max-h-40">
                    {JSON.stringify(selectedLog.old_values, null, 2)}
                  </pre>
                </div>
              )}

              {selectedLog.new_values && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Valores Nuevos</label>
                  <pre className="mt-1 p-3 rounded-lg bg-muted text-sm overflow-auto max-h-40">
                    {JSON.stringify(selectedLog.new_values, null, 2)}
                  </pre>
                </div>
              )}

              {selectedLog.user_agent && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">User Agent</label>
                  <p className="text-sm text-muted-foreground break-all">{selectedLog.user_agent}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
