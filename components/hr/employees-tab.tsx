"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { createClient } from "@/lib/supabase/client"
import { EmployeeDialog } from "./employee-dialog"
import { EmployeesTable } from "./employees-table"

export function EmployeesTab() {
  const [employees, setEmployees] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null)
  const supabase = createClient()

  const loadEmployees = async () => {
    try {
      const { data, error } = await supabase.from("employees").select("*").order("created_at", { ascending: false })

      if (error) throw error
      console.log("[v0] Loaded employees:", data)
      setEmployees(data || [])
    } catch (error: any) {
      console.error("[v0] Error loading employees:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadEmployees()
  }, [])

  const handleEdit = (employee: any) => {
    setSelectedEmployee(employee)
    setDialogOpen(true)
  }

  const handleCloseDialog = () => {
    setDialogOpen(false)
    setSelectedEmployee(null)
    loadEmployees()
  }

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Empleados</CardTitle>
            <CardDescription>Gestiona la información de los empleados</CardDescription>
          </div>
          <Button onClick={() => setDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Nuevo Empleado
          </Button>
        </CardHeader>
        <CardContent>
          <EmployeesTable employees={employees} loading={loading} onEdit={handleEdit} onRefresh={loadEmployees} />
        </CardContent>
      </Card>

      <EmployeeDialog open={dialogOpen} onClose={handleCloseDialog} employee={selectedEmployee} />
    </>
  )
}
