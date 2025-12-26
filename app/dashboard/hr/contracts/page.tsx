"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, Search, Download, DollarSign, Users, AlertCircle, CheckCircle, Eye } from "lucide-react"
import { createBrowserClient } from "@supabase/ssr"
import { toast } from "sonner"
import { format, differenceInDays, addDays } from "date-fns"

export default function ContractsPage() {
  const [contracts, setContracts] = useState<any[]>([])
  const [employees, setEmployees] = useState<any[]>([])
  const [contractTypes, setContractTypes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [filterType, setFilterType] = useState("all")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedContract, setSelectedContract] = useState<any>(null)
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  const [formData, setFormData] = useState({
    employee_id: "",
    contract_type_id: "",
    start_date: "",
    end_date: "",
    base_salary: "",
    position: "",
    department: "",
    work_hours_per_week: "48",
    has_transport_allowance: true,
    has_integral_salary: false,
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const [contractsRes, employeesRes, typesRes] = await Promise.all([
        supabase
          .from("employee_contracts")
          .select(`
            *,
            employees(id, first_name, last_name, employee_code),
            contract_types(id, name)
          `)
          .order("created_at", { ascending: false }),
        supabase
          .from("employees")
          .select("id, first_name, last_name, employee_code, status")
          .eq("status", "active")
          .order("first_name"),
        supabase.from("contract_types").select("*").eq("is_active", true),
      ])

      if (employeesRes.error) {
        console.error("[v0] Error loading employees:", employeesRes.error)
        toast.error("Error al cargar empleados: " + employeesRes.error.message)
      }

      if (contractsRes.error) {
        console.error("[v0] Error loading contracts:", contractsRes.error)
      }

      if (typesRes.error) {
        console.error("[v0] Error loading contract types:", typesRes.error)
      }

      console.log("[v0] Employees loaded:", employeesRes.data?.length || 0)
      console.log("[v0] Contracts loaded:", contractsRes.data?.length || 0)
      console.log("[v0] Contract types loaded:", typesRes.data?.length || 0)

      setContracts(contractsRes.data || [])
      setEmployees(employeesRes.data || [])
      setContractTypes(typesRes.data || [])
    } catch (error: any) {
      console.error("[v0] Error in loadData:", error)
      toast.error("Error al cargar datos")
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async () => {
    try {
      const contractNumber = `CTR-${Date.now().toString().slice(-6)}`
      const payload = {
        ...formData,
        contract_number: contractNumber,
        base_salary: Number.parseFloat(formData.base_salary),
        work_hours_per_week: Number.parseInt(formData.work_hours_per_week),
        probation_end_date: formData.start_date
          ? format(addDays(new Date(formData.start_date), 60), "yyyy-MM-dd")
          : null,
      }

      const { error } = await supabase.from("employee_contracts").insert(payload)

      if (error) throw error
      toast.success("Contrato creado exitosamente")
      setDialogOpen(false)
      loadData()
      resetForm()
    } catch (error: any) {
      toast.error(error.message || "Error al crear contrato")
    }
  }

  const resetForm = () => {
    setFormData({
      employee_id: "",
      contract_type_id: "",
      start_date: "",
      end_date: "",
      base_salary: "",
      position: "",
      department: "",
      work_hours_per_week: "48",
      has_transport_allowance: true,
      has_integral_salary: false,
    })
  }

  const getContractStatus = (contract: any) => {
    if (!contract.is_active) return { label: "Terminado", color: "bg-gray-500" }
    if (contract.end_date) {
      const daysLeft = differenceInDays(new Date(contract.end_date), new Date())
      if (daysLeft < 0) return { label: "Vencido", color: "bg-red-500" }
      if (daysLeft <= 30) return { label: "Por vencer", color: "bg-yellow-500" }
    }
    return { label: "Activo", color: "bg-green-500" }
  }

  const filteredContracts = contracts.filter((c) => {
    const matchesSearch =
      c.employees?.first_name?.toLowerCase().includes(search.toLowerCase()) ||
      c.employees?.last_name?.toLowerCase().includes(search.toLowerCase()) ||
      c.contract_number?.toLowerCase().includes(search.toLowerCase())
    const matchesType = filterType === "all" || c.contract_type_id === filterType
    return matchesSearch && matchesType
  })

  // Stats
  const activeContracts = contracts.filter((c) => c.is_active).length
  const expiringContracts = contracts.filter((c) => {
    if (!c.end_date || !c.is_active) return false
    const daysLeft = differenceInDays(new Date(c.end_date), new Date())
    return daysLeft >= 0 && daysLeft <= 30
  }).length
  const totalPayroll = contracts.filter((c) => c.is_active).reduce((sum, c) => sum + (c.base_salary || 0), 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Contratos Laborales</h1>
          <p className="text-muted-foreground">Gestión de contratos de empleados</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Nuevo Contrato
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Crear Nuevo Contrato</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-4 py-4">
              <div className="space-y-2">
                <Label>Empleado *</Label>
                <Select
                  value={formData.employee_id}
                  onValueChange={(v) => setFormData({ ...formData, employee_id: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar empleado" />
                  </SelectTrigger>
                  <SelectContent>
                    {employees.map((emp) => (
                      <SelectItem key={emp.id} value={emp.id}>
                        {emp.first_name} {emp.last_name} ({emp.employee_code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Tipo de Contrato *</Label>
                <Select
                  value={formData.contract_type_id}
                  onValueChange={(v) => setFormData({ ...formData, contract_type_id: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    {contractTypes.map((type) => (
                      <SelectItem key={type.id} value={type.id}>
                        {type.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Fecha de Inicio *</Label>
                <Input
                  type="date"
                  value={formData.start_date}
                  onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label>Fecha de Fin (vacío = indefinido)</Label>
                <Input
                  type="date"
                  value={formData.end_date}
                  onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label>Salario Base *</Label>
                <Input
                  type="number"
                  placeholder="0.00"
                  value={formData.base_salary}
                  onChange={(e) => setFormData({ ...formData, base_salary: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label>Cargo *</Label>
                <Input
                  placeholder="Ej: Analista de Ventas"
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label>Departamento</Label>
                <Input
                  placeholder="Ej: Comercial"
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label>Horas/Semana</Label>
                <Input
                  type="number"
                  value={formData.work_hours_per_week}
                  onChange={(e) => setFormData({ ...formData, work_hours_per_week: e.target.value })}
                />
              </div>

              <div className="col-span-2 flex gap-6">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.has_transport_allowance}
                    onChange={(e) => setFormData({ ...formData, has_transport_allowance: e.target.checked })}
                    className="rounded"
                  />
                  <span className="text-sm">Auxilio de Transporte</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.has_integral_salary}
                    onChange={(e) => setFormData({ ...formData, has_integral_salary: e.target.checked })}
                    className="rounded"
                  />
                  <span className="text-sm">Salario Integral</span>
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={handleSubmit} disabled={!formData.employee_id || !formData.base_salary}>
                Crear Contrato
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-green-500/10">
                <CheckCircle className="h-6 w-6 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{activeContracts}</p>
                <p className="text-sm text-muted-foreground">Contratos Activos</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-yellow-500/10">
                <AlertCircle className="h-6 w-6 text-yellow-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{expiringContracts}</p>
                <p className="text-sm text-muted-foreground">Por Vencer (30 días)</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-blue-500/10">
                <Users className="h-6 w-6 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{contracts.length}</p>
                <p className="text-sm text-muted-foreground">Total Contratos</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-purple-500/10">
                <DollarSign className="h-6 w-6 text-purple-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">${totalPayroll.toLocaleString("es-CO")}</p>
                <p className="text-sm text-muted-foreground">Nómina Mensual</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por nombre o número de contrato..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Tipo de contrato" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los tipos</SelectItem>
                {contractTypes.map((type) => (
                  <SelectItem key={type.id} value={type.id}>
                    {type.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Contrato</TableHead>
                <TableHead>Empleado</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Cargo</TableHead>
                <TableHead>Salario</TableHead>
                <TableHead>Vigencia</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredContracts.map((contract) => {
                const status = getContractStatus(contract)
                return (
                  <TableRow key={contract.id}>
                    <TableCell className="font-medium">{contract.contract_number}</TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">
                          {contract.employees?.first_name} {contract.employees?.last_name}
                        </p>
                        <p className="text-xs text-muted-foreground">{contract.employees?.employee_code}</p>
                      </div>
                    </TableCell>
                    <TableCell>{contract.contract_types?.name}</TableCell>
                    <TableCell>{contract.position}</TableCell>
                    <TableCell>${contract.base_salary?.toLocaleString("es-CO")}</TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <p>{format(new Date(contract.start_date), "dd/MM/yyyy")}</p>
                        <p className="text-muted-foreground">
                          {contract.end_date ? format(new Date(contract.end_date), "dd/MM/yyyy") : "Indefinido"}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={`${status.color} text-white`}>{status.label}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon">
                          <Download className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
              {filteredContracts.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    No se encontraron contratos
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
