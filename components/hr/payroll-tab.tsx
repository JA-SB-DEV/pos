"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { createClient } from "@/lib/supabase/client"
import { PayrollDialog } from "./payroll-dialog"
import { PayrollTable } from "./payroll-table"

export function PayrollTab() {
  const [payrolls, setPayrolls] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedPayroll, setSelectedPayroll] = useState<any>(null)
  const supabase = createClient()

  const loadPayrolls = async () => {
    try {
      const { data, error } = await supabase
        .from("payroll")
        .select("*, employees(first_name, last_name, employee_code)")
        .order("payment_date", { ascending: false })

      if (error) throw error
      console.log("[v0] Loaded payrolls:", data)
      setPayrolls(data || [])
    } catch (error: any) {
      console.error("[v0] Error loading payrolls:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPayrolls()
  }, [])

  const handleEdit = (payroll: any) => {
    setSelectedPayroll(payroll)
    setDialogOpen(true)
  }

  const handleCloseDialog = () => {
    setDialogOpen(false)
    setSelectedPayroll(null)
    loadPayrolls()
  }

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Nómina</CardTitle>
            <CardDescription>Registra y gestiona los pagos de nómina</CardDescription>
          </div>
          <Button onClick={() => setDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Nueva Nómina
          </Button>
        </CardHeader>
        <CardContent>
          <PayrollTable payrolls={payrolls} loading={loading} onEdit={handleEdit} onRefresh={loadPayrolls} />
        </CardContent>
      </Card>

      <PayrollDialog open={dialogOpen} onClose={handleCloseDialog} payroll={selectedPayroll} />
    </>
  )
}
