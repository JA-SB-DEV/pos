"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus } from 'lucide-react'
import { SettlementsTable } from "@/components/hr/settlements-table"
import { SettlementDialog } from "@/components/hr/settlement-dialog"
import { createBrowserClient } from "@supabase/ssr"
import { toast } from "@/hooks/use-toast"

export default function SettlementsPage() {
  const [settlements, setSettlements] = useState<any[]>([])
  const [employees, setEmployees] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      
      const [settlementsRes, employeesRes] = await Promise.all([
        supabase
          .from("settlements")
          .select(`
            *,
            employee:employees(id, first_name, last_name, id_number, position)
          `)
          .order("settlement_date", { ascending: false }),
        supabase
          .from("employees")
          .select("*")
          .eq("status", "active")
          .order("first_name")
      ])

      if (settlementsRes.error) throw settlementsRes.error
      if (employeesRes.error) throw employeesRes.error

      setSettlements(settlementsRes.data || [])
      setEmployees(employeesRes.data || [])
    } catch (error: any) {
      console.error("Error loading data:", error)
      toast({
        title: "Error",
        description: "No se pudieron cargar las liquidaciones",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Liquidaciones Finales</h1>
          <p className="text-muted-foreground">
            Gestiona las liquidaciones de retiro de empleados
          </p>
        </div>
        <Button onClick={() => setIsDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Nueva Liquidación
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Historial de Liquidaciones</CardTitle>
          <CardDescription>
            Registro completo de liquidaciones finales por retiro de empleados
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SettlementsTable 
            settlements={settlements} 
            loading={loading}
            onRefresh={loadData}
          />
        </CardContent>
      </Card>

      <SettlementDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        employees={employees}
        onSuccess={loadData}
      />
    </div>
  )
}
