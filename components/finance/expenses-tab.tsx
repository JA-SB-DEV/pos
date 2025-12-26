"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { createClient } from "@/lib/supabase/client"
import { ExpenseDialog } from "./expense-dialog"
import { ExpensesTable } from "./expenses-table"

export function ExpensesTab() {
  const [expenses, setExpenses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedExpense, setSelectedExpense] = useState<any>(null)
  const supabase = createClient()

  const loadExpenses = async () => {
    try {
      const { data, error } = await supabase
        .from("expenses")
        .select("*, suppliers(company_name)")
        .order("payment_date", { ascending: false })

      if (error) throw error
      console.log("[v0] Loaded expenses:", data)
      setExpenses(data || [])
    } catch (error: any) {
      console.error("[v0] Error loading expenses:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadExpenses()
  }, [])

  const handleEdit = (expense: any) => {
    setSelectedExpense(expense)
    setDialogOpen(true)
  }

  const handleCloseDialog = () => {
    setDialogOpen(false)
    setSelectedExpense(null)
    loadExpenses()
  }

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Gastos</CardTitle>
            <CardDescription>Registra y gestiona los gastos de la empresa</CardDescription>
          </div>
          <Button onClick={() => setDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Nuevo Gasto
          </Button>
        </CardHeader>
        <CardContent>
          <ExpensesTable expenses={expenses} loading={loading} onEdit={handleEdit} onRefresh={loadExpenses} />
        </CardContent>
      </Card>

      <ExpenseDialog open={dialogOpen} onClose={handleCloseDialog} expense={selectedExpense} />
    </>
  )
}
