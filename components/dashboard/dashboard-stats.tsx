"use client"

import { Card, CardContent } from "@/components/ui/card"
import { DollarSign, Users, Package, FileText } from "lucide-react"
import { useCurrencyFormat } from "@/hooks/use-currency-format"

interface DashboardStatsProps {
  totalIncome: number
  customersCount: number
  productsCount: number
  pendingInvoices: number
}

export function DashboardStats({ totalIncome, customersCount, productsCount, pendingInvoices }: DashboardStatsProps) {
  const { formatWithEquivalent } = useCurrencyFormat()

  const formattedIncome = formatWithEquivalent(totalIncome)

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      <Card className="border-none shadow-sm hover:shadow-md transition-shadow">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Ingresos Totales</p>
              <div className="space-y-1">
                <p className="text-3xl font-semibold tracking-tight">{formattedIncome}</p>
                <p className="text-xs text-muted-foreground">Pagos recibidos</p>
              </div>
            </div>
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
              <DollarSign className="h-7 w-7 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-none shadow-sm hover:shadow-md transition-shadow">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Clientes</p>
              <div className="space-y-1">
                <p className="text-3xl font-semibold tracking-tight">{customersCount}</p>
                <p className="text-xs text-muted-foreground">Total de clientes</p>
              </div>
            </div>
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/30">
              <Users className="h-7 w-7 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-none shadow-sm hover:shadow-md transition-shadow">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Productos</p>
              <div className="space-y-1">
                <p className="text-3xl font-semibold tracking-tight">{productsCount}</p>
                <p className="text-xs text-muted-foreground">En inventario</p>
              </div>
            </div>
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-orange-100 dark:bg-orange-900/30">
              <Package className="h-7 w-7 text-orange-600 dark:text-orange-400" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-none shadow-sm hover:shadow-md transition-shadow">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Facturas Pendientes</p>
              <div className="space-y-1">
                <p className="text-3xl font-semibold tracking-tight">{pendingInvoices}</p>
                <p className="text-xs text-muted-foreground">Por cobrar</p>
              </div>
            </div>
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-purple-100 dark:bg-purple-900/30">
              <FileText className="h-7 w-7 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
