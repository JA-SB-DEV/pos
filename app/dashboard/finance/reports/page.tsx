import { createServerClient } from "@/lib/supabase/server"
import { FinancialReportsView } from "@/components/finance/reports-view"

export default async function FinanceReportsPage() {
  const supabase = await createServerClient()

  // Obtener datos de P&L
  const { data: profitLoss } = await supabase
    .from("financial_profit_loss")
    .select("*")
    .order("period", { ascending: false })
    .limit(12)

  // Obtener flujo de caja
  const { data: cashFlow } = await supabase
    .from("cash_flow_statement")
    .select("*")
    .order("period", { ascending: false })
    .limit(12)

  // Obtener balance general
  const { data: balanceSheet } = await supabase.rpc("get_balance_sheet")

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Reportes Financieros</h1>
        <p className="text-muted-foreground">Análisis completo de la situación financiera</p>
      </div>

      <FinancialReportsView profitLoss={profitLoss || []} cashFlow={cashFlow || []} balanceSheet={balanceSheet || []} />
    </div>
  )
}
