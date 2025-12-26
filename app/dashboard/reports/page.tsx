"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { SalesReport } from "@/components/reports/sales-report"
import { ExpensesReport } from "@/components/reports/expenses-report"
import { InventoryReport } from "@/components/reports/inventory-report"
import { ProfitabilityReport } from "@/components/reports/profitability-report"
import { CustomersReport } from "@/components/reports/customers-report"
import { SuppliersReport } from "@/components/reports/suppliers-report"
import { ModuleHelpButton } from "@/components/ui/module-help-button"

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Reportes</h1>
          <p className="text-muted-foreground">Análisis y estadísticas del negocio</p>
        </div>
        <ModuleHelpButton moduleKey="reports" />
      </div>

      <Tabs defaultValue="sales" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3 lg:grid-cols-6">
          <TabsTrigger value="sales">Ventas</TabsTrigger>
          <TabsTrigger value="expenses">Gastos</TabsTrigger>
          <TabsTrigger value="inventory">Inventario</TabsTrigger>
          <TabsTrigger value="profitability">Rentabilidad</TabsTrigger>
          <TabsTrigger value="customers">Clientes</TabsTrigger>
          <TabsTrigger value="suppliers">Proveedores</TabsTrigger>
        </TabsList>

        <TabsContent value="sales">
          <SalesReport />
        </TabsContent>

        <TabsContent value="expenses">
          <ExpensesReport />
        </TabsContent>

        <TabsContent value="inventory">
          <InventoryReport />
        </TabsContent>

        <TabsContent value="profitability">
          <ProfitabilityReport />
        </TabsContent>

        <TabsContent value="customers">
          <CustomersReport />
        </TabsContent>

        <TabsContent value="suppliers">
          <SuppliersReport />
        </TabsContent>
      </Tabs>
    </div>
  )
}
