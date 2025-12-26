import { createServerClient } from "@/lib/supabase/server"
import { PaymentsTable } from "@/components/payments/payments-table"
import { Button } from "@/components/ui/button"
import { ModuleHelpButton } from "@/components/ui/module-help-button"
import { CreateCreditAgreementDialog } from "@/components/finance/create-credit-agreement-dialog" // Importar diálogo de crédito
import { Plus, FileText } from 'lucide-react'
import Link from "next/link"

export default async function PaymentsPage() {
  const supabase = await createServerClient()

  const { data: payments, error } = await supabase
    .from("payments")
    .select("*, sales_invoices(invoice_number, customers(company_name, contact_name))")
    .order("payment_date", { ascending: false })

  if (error) {
    console.error("[v0] Error loading payments:", error)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Pagos</h1>
          <p className="text-muted-foreground">Gestiona los pagos de facturas</p>
        </div>
        <div className="flex gap-2">
          <ModuleHelpButton moduleKey="payments" />
          <CreateCreditAgreementDialog />
          <Link href="/dashboard/payments/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Registrar Pago
            </Button>
          </Link>
        </div>
      </div>

      <PaymentsTable payments={payments || []} />
    </div>
  )
}
