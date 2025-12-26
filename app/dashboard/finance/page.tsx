"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ModuleHelpButton } from "@/components/ui/module-help-button"
import { Button } from "@/components/ui/button"
import { ExpensesTab } from "@/components/finance/expenses-tab"
import { IncomeTab } from "@/components/finance/income-tab"
import { BankAccountsTab } from "@/components/finance/bank-accounts-tab"
import { BudgetsTab } from "@/components/finance/budgets-tab"
import { CostCentersTab } from "@/components/finance/cost-centers-tab"
import { LayoutDashboard } from "lucide-react"
import Link from "next/link"

export default function FinancePage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Finanzas</h1>
          <p className="text-muted-foreground">Gestiona tus finanzas empresariales</p>
        </div>
        <div className="flex gap-2">
          <Link href="/dashboard/finance/dashboard">
            <Button variant="outline">
              <LayoutDashboard className="mr-2 h-4 w-4" />
              Dashboard Financiero
            </Button>
          </Link>
          <ModuleHelpButton moduleKey="finance" />
        </div>
      </div>

      <Tabs defaultValue="expenses" className="space-y-4">
        <TabsList>
          <TabsTrigger value="expenses">Gastos</TabsTrigger>
          <TabsTrigger value="income">Ingresos</TabsTrigger>
          <TabsTrigger value="accounts">Cuentas Bancarias</TabsTrigger>
          <TabsTrigger value="budgets">Presupuestos</TabsTrigger>
          <TabsTrigger value="cost-centers">Centros de Costo</TabsTrigger>
        </TabsList>

        <TabsContent value="expenses">
          <ExpensesTab />
        </TabsContent>

        <TabsContent value="income">
          <IncomeTab />
        </TabsContent>

        <TabsContent value="accounts">
          <BankAccountsTab />
        </TabsContent>

        <TabsContent value="budgets">
          <BudgetsTab />
        </TabsContent>

        <TabsContent value="cost-centers">
          <CostCentersTab />
        </TabsContent>
      </Tabs>
    </div>
  )
}
