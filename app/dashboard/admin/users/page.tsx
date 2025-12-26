"use client"

import { useState, useEffect, useMemo } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { toast } from "sonner"
import { UserPlus, Shield, Search } from "lucide-react"
import { HelpButton } from "@/components/ui/help-button"

interface User {
  id: string
  email: string
  full_name: string
  department: string
  created_at: string
}

interface Permission {
  id: string
  module: string
  action: string
  display_name: string
  description: string
}

export default function UsersManagementPage() {
  const [users, setUsers] = useState<User[]>([])
  const [permissions, setPermissions] = useState<Permission[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [showPermissionsDialog, setShowPermissionsDialog] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [permissionSearch, setPermissionSearch] = useState("")

  const [newUser, setNewUser] = useState({
    email: "",
    password: "",
    full_name: "",
    phone: "",
    department: "",
  })

  const [selectedPermissions, setSelectedPermissions] = useState<{ [key: string]: boolean }>({})

  const supabase = createClient()

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)

      const { data: profilesData, error: profilesError } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false })

      if (profilesError) throw profilesError

      const { data: permissionsData, error: permissionsError } = await supabase
        .from("permissions")
        .select("*")
        .order("module", { ascending: true })

      if (permissionsError) throw permissionsError

      setUsers(profilesData || [])
      setPermissions(permissionsData || [])
    } catch (error: any) {
      console.error("Error loading data:", error)
      toast.error("Error al cargar datos")
    } finally {
      setLoading(false)
    }
  }

  const handleCreateUser = async () => {
    try {
      if (!newUser.email || !newUser.password || !newUser.full_name) {
        toast.error("Por favor complete todos los campos requeridos")
        return
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(newUser.email)) {
        toast.error("El email no tiene un formato válido")
        return
      }

      if (newUser.password.length < 6) {
        toast.error("La contraseña debe tener al menos 6 caracteres")
        return
      }

      const response = await fetch("/api/admin/create-user", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newUser),
      })

      const data = await response.json()

      if (!response.ok) {
        if (response.status === 409) {
          toast.error("Ya existe un usuario con este email. Por favor use otro email.")
          return
        }
        throw new Error(data.error || "Error al crear usuario")
      }

      toast.success("Usuario creado exitosamente")
      setShowCreateDialog(false)
      setNewUser({
        email: "",
        password: "",
        full_name: "",
        phone: "",
        department: "",
      })
      loadData()
    } catch (error: any) {
      console.error("Error creating user:", error)
      toast.error(error.message || "Error al crear usuario")
    }
  }

  const handleManagePermissions = async (user: User) => {
    setSelectedUser(user)
    setPermissionSearch("")

    const { data, error } = await supabase
      .from("user_permissions")
      .select("permission_id")
      .eq("user_id", user.id)
      .eq("is_active", true)

    if (!error && data) {
      const permsObj: { [key: string]: boolean } = {}
      data.forEach((p) => {
        permsObj[p.permission_id] = true
      })
      setSelectedPermissions(permsObj)
    }

    setShowPermissionsDialog(true)
  }

  const handleSavePermissions = async () => {
    if (!selectedUser) {
      toast.error("Error: Usuario no seleccionado")
      return
    }

    try {
      const permsToInsert = Object.entries(selectedPermissions)
        .filter(([_, checked]) => checked)
        .map(([permissionId, _]) => ({
          user_id: selectedUser.id,
          permission_id: permissionId,
          is_active: true,
        }))

      const response = await fetch("/api/admin/update-permissions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: selectedUser.id,
          permissions: permsToInsert,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Error al guardar permisos")
      }

      toast.success("Permisos actualizados")
      setShowPermissionsDialog(false)
      setSelectedPermissions({})
    } catch (error: any) {
      console.error("Error saving permissions:", error)
      toast.error(error.message || "Error al guardar permisos")
    }
  }

  const handleSelectAllPermissions = () => {
    const allPerms: { [key: string]: boolean } = {}
    permissions.forEach((perm) => {
      allPerms[perm.id] = true
    })
    setSelectedPermissions(allPerms)
    toast.success("Todos los permisos seleccionados")
  }

  const handleSelectModulePermissions = (module: string) => {
    const modulePerms = permissions.filter((p) => p.module === module)
    const newPerms = { ...selectedPermissions }
    modulePerms.forEach((perm) => {
      newPerms[perm.id] = true
    })
    setSelectedPermissions(newPerms)
    toast.success(`Permisos de ${module} seleccionados`)
  }

  const handleClearAllPermissions = () => {
    setSelectedPermissions({})
    toast.success("Todos los permisos deseleccionados")
  }

  const filteredUsers = users.filter(
    (user) =>
      user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.department?.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const permissionsByModule = useMemo(() => {
    const filtered = permissions.filter(
      (perm) =>
        permissionSearch === "" ||
        perm.display_name?.toLowerCase().includes(permissionSearch.toLowerCase()) ||
        perm.module?.toLowerCase().includes(permissionSearch.toLowerCase()) ||
        perm.action?.toLowerCase().includes(permissionSearch.toLowerCase()) ||
        perm.description?.toLowerCase().includes(permissionSearch.toLowerCase()),
    )

    return filtered.reduce(
      (acc, perm) => {
        if (!acc[perm.module]) {
          acc[perm.module] = []
        }
        acc[perm.module].push(perm)
        return acc
      },
      {} as { [key: string]: Permission[] },
    )
  }, [permissions, permissionSearch])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">Cargando usuarios...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Gestión de Usuarios</h1>
          <p className="text-muted-foreground mt-1">Administre usuarios y permisos del sistema</p>
        </div>
        <div className="flex items-center gap-2">
          <HelpButton module="users" />
          <Button onClick={() => setShowCreateDialog(true)}>
            <UserPlus className="h-4 w-4 mr-2" />
            Nuevo Usuario
          </Button>
        </div>
      </div>

      {/* Búsqueda */}
      <Card className="p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por email, nombre o departamento..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </Card>

      {/* Tabla de usuarios */}
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Usuario</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Departamento</TableHead>
              <TableHead>Fecha Registro</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredUsers.map((user) => (
              <TableRow key={user.id}>
                <TableCell className="font-medium">{user.full_name}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>{user.department || "N/A"}</TableCell>
                <TableCell>{new Date(user.created_at).toLocaleDateString()}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="sm" onClick={() => handleManagePermissions(user)}>
                    <Shield className="h-4 w-4 mr-2" />
                    Permisos
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      {/* Dialog Crear Usuario */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Crear Nuevo Usuario</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Email *</Label>
              <Input
                type="email"
                value={newUser.email}
                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                placeholder="usuario@empresa.com"
              />
            </div>
            <div>
              <Label>Contraseña *</Label>
              <Input
                type="password"
                value={newUser.password}
                onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                placeholder="••••••••"
              />
            </div>
            <div>
              <Label>Nombre Completo *</Label>
              <Input
                value={newUser.full_name}
                onChange={(e) => setNewUser({ ...newUser, full_name: e.target.value })}
                placeholder="Juan Pérez"
              />
            </div>
            <div>
              <Label>Teléfono</Label>
              <Input
                value={newUser.phone}
                onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
                placeholder="3001234567"
              />
            </div>
            <div>
              <Label>Departamento</Label>
              <Input
                value={newUser.department}
                onChange={(e) => setNewUser({ ...newUser, department: e.target.value })}
                placeholder="Ventas"
              />
            </div>
            <div className="flex gap-2 pt-4">
              <Button onClick={handleCreateUser} className="flex-1">
                Crear Usuario
              </Button>
              <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                Cancelar
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog Gestionar Permisos */}
      <Dialog open={showPermissionsDialog} onOpenChange={setShowPermissionsDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>Gestionar Permisos - {selectedUser?.full_name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 flex-1 overflow-hidden flex flex-col">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar permisos por nombre, módulo o acción..."
                value={permissionSearch}
                onChange={(e) => setPermissionSearch(e.target.value)}
                className="pl-10"
              />
            </div>

            <div className="flex gap-2 flex-wrap">
              <Button size="sm" variant="outline" onClick={handleSelectAllPermissions}>
                Seleccionar Todos
              </Button>
              <Button size="sm" variant="outline" onClick={handleClearAllPermissions}>
                Limpiar Todos
              </Button>
            </div>

            <div className="space-y-4 overflow-y-auto flex-1 pr-2">
              {Object.keys(permissionsByModule).length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No se encontraron permisos que coincidan con "{permissionSearch}"
                </div>
              ) : (
                Object.entries(permissionsByModule).map(([module, perms]) => (
                  <div key={module} className="space-y-2 border rounded-lg p-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold capitalize">{module}</h3>
                      <Button size="sm" variant="ghost" onClick={() => handleSelectModulePermissions(module)}>
                        Seleccionar Módulo
                      </Button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {perms.map((perm) => (
                        <div key={perm.id} className="flex items-center space-x-2">
                          <Checkbox
                            id={perm.id}
                            checked={selectedPermissions[perm.id] || false}
                            onCheckedChange={(checked) => {
                              setSelectedPermissions({
                                ...selectedPermissions,
                                [perm.id]: checked as boolean,
                              })
                            }}
                          />
                          <Label htmlFor={perm.id} className="text-sm cursor-pointer" title={perm.description}>
                            {perm.display_name}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="flex gap-2 pt-4 border-t">
              <Button onClick={handleSavePermissions} className="flex-1">
                Guardar Permisos
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setShowPermissionsDialog(false)
                  setSelectedPermissions({})
                  setPermissionSearch("")
                }}
              >
                Cancelar
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
