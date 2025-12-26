"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowUpRight, ArrowDownLeft, AlertCircle } from "lucide-react"
import { useMemo } from "react"
import { useCurrencyFormat } from "@/hooks/use-currency-format"

interface AccountsAnalysisProps {
  receivable: Array<{
    invoice_number: string
    total_amount: number
    paid_amount: number
    due_date: string
    customers: { company_name: string; contact_name: string } | null
  }>
  payable: Array<{
    order_number: string
    total_amount: number
    paid_amount: number
    expected_date: string
    suppliers: { company_name: string } | null
  }>
}

export function AccountsAnalysis({ receivable, payable }: AccountsAnalysisProps) {
  const { formatWithEquivalent } = useCurrencyFormat()

  const { totalReceivable, overdueReceivable } = useMemo(() => {
    const today = new Date().toISOString().split("T")[0]
    let total = 0
    let overdue = 0

    receivable.forEach((inv) => {
      const pending = inv.total_amount - (inv.paid_amount || 0)
      total += pending
      if (inv.due_date < today) {
        overdue += pending
      }
    })

    return { totalReceivable: total, overdueReceivable: overdue }
  }, [receivable])

  const totalPayable = useMemo(() => {
    return payable.reduce((sum, po) => sum + (po.total_amount - (po.paid_amount || 0)), 0)
  }, [payable])

  const formattedReceivable = formatWithEquivalent(totalReceivable)
  const formattedOverdue = formatWithEquivalent(overdueReceivable)
  const formattedPayable = formatWithEquivalent(totalPayable)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Análisis de Cuentas</CardTitle>
        <CardDescription>Cuentas por cobrar y por pagar</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Por Cobrar */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="rounded-full bg-green-100 p-2 dark:bg-green-900/30">
              <ArrowUpRight className="h-4 w-4 text-green-600 dark:text-green-400" />
            </div>
            <h3 className="font-semibold">Por Cobrar</h3>
          </div>
          <div className="space-y-2">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-muted-foreground">Total</span>
              <span className="text-2xl font-bold text-green-600 dark:text-green-400">{formattedReceivable}</span>
            </div>
            {overdueReceivable > 0 && (
              <div className="flex items-center gap-2 rounded-lg bg-red-50 p-3 dark:bg-red-900/20">
                <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-red-900 dark:text-red-100">Vencidas</p>
                  <p className="text-xs text-red-700 dark:text-red-300">{formattedOverdue} pendientes</p>
                </div>
              </div>
            )}
            <div className="space-y-2 pt-2">
              {receivable.slice(0, 3).map((inv) => (
                <div key={inv.invoice_number} className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    {inv.customers?.company_name || inv.customers?.contact_name || "Cliente"}
                  </span>
                  <Badge variant="outline">
                    ${(inv.total_amount - (inv.paid_amount || 0)).toLocaleString("es-CO")}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t" />

        {/* Por Pagar */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="rounded-full bg-red-100 p-2 dark:bg-red-900/30">
              <ArrowDownLeft className="h-4 w-4 text-red-600 dark:text-red-400" />
            </div>
            <h3 className="font-semibold">Por Pagar</h3>
          </div>
          <div className="space-y-2">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-muted-foreground">Total</span>
              <span className="text-2xl font-bold text-red-600 dark:text-red-400">{formattedPayable}</span>
            </div>
            <div className="space-y-2 pt-2">
              {payable.slice(0, 3).map((po) => (
                <div key={po.order_number} className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{po.suppliers?.company_name || "Proveedor"}</span>
                  <Badge variant="outline">${(po.total_amount - (po.paid_amount || 0)).toLocaleString("es-CO")}</Badge>
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
