"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { formatCurrency } from "@/lib/utils"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"

export function FinancialReportsView({
  profitLoss,
  cashFlow,
  balanceSheet,
}: {
  profitLoss: any[]
  cashFlow: any[]
  balanceSheet: any[]
}) {
  return (
    <Tabs defaultValue="profit-loss" className="space-y-4">
      <TabsList>
        <TabsTrigger value="profit-loss">Estado de Resultados</TabsTrigger>
        <TabsTrigger value="cash-flow">Flujo de Caja</TabsTrigger>
        <TabsTrigger value="balance-sheet">Balance General</TabsTrigger>
      </TabsList>

      <TabsContent value="profit-loss" className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Estado de Resultados - Últimos 12 Meses</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={profitLoss}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="period" />
                <YAxis />
                <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                <Legend />
                <Bar dataKey="total_income" name="Ingresos" fill="#10b981" />
                <Bar dataKey="total_expenses" name="Gastos" fill="#ef4444" />
                <Bar dataKey="net_profit" name="Utilidad Neta" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="cash-flow" className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Flujo de Caja - Últimos 12 Meses</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={cashFlow}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="period" />
                <YAxis />
                <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                <Legend />
                <Bar dataKey="cash_inflow" name="Entradas" fill="#10b981" />
                <Bar dataKey="cash_outflow" name="Salidas" fill="#ef4444" />
                <Bar dataKey="closing_balance" name="Balance Final" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="balance-sheet" className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Activos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {balanceSheet
                  .filter((item) => item.category === "Activos")
                  .map((item, idx) => (
                    <div key={idx} className="flex justify-between">
                      <span className="text-sm">{item.subcategory}</span>
                      <span className="font-mono text-sm font-semibold">{formatCurrency(item.amount)}</span>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Pasivos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {balanceSheet
                  .filter((item) => item.category === "Pasivos")
                  .map((item, idx) => (
                    <div key={idx} className="flex justify-between">
                      <span className="text-sm">{item.subcategory}</span>
                      <span className="font-mono text-sm font-semibold">{formatCurrency(item.amount)}</span>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </TabsContent>
    </Tabs>
  )
}
