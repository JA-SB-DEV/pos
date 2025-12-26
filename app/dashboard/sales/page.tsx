import { createServerClient } from "@/lib/supabase/server"
import { SalesTable } from "@/components/sales/sales-table"
import { Button } from "@/components/ui/button"
import { ModuleHelpButton } from "@/components/ui/module-help-button"
import { Plus } from 'lucide-react'
import Link from "next/link"

export default async function SalesPage() {
  const supabase = await createServerClient()

  const { data: invoices, error } = await supabase
    .from("sales_invoices")
    .select("*, customers(company_name, contact_name)")
    .order("created_at", { ascending: false })

  if (error) {
    console.error("[v0] Error loading invoices:", error)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Ventas</h1>
          <p className="text-muted-foreground">Gestiona tus facturas de venta</p>
        </div>
        <div className="flex gap-2">
          <ModuleHelpButton moduleKey="sales" />
          <Link href="/dashboard/sales/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nueva Factura
            </Button>
          </Link>
        </div>
      </div>

      <SalesTable invoices={invoices || []} />
    </div>
  )
}
