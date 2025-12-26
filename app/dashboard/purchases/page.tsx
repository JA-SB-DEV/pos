import { createServerClient } from "@/lib/supabase/server"
import { PurchasesTable } from "@/components/purchases/purchases-table"
import { Button } from "@/components/ui/button"
import { ModuleHelpButton } from "@/components/ui/module-help-button"
import { Plus } from 'lucide-react'
import Link from "next/link"

export default async function PurchasesPage() {
  const supabase = await createServerClient()

  const { data: purchases, error } = await supabase
    .from("purchase_orders")
    .select("*, suppliers(company_name)")
    .order("created_at", { ascending: false })

  if (error) {
    console.error("[v0] Error loading purchases:", error)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Compras</h1>
          <p className="text-muted-foreground">Gestiona tus órdenes de compra</p>
        </div>
        <div className="flex gap-2">
          <ModuleHelpButton moduleKey="purchases" />
          <Link href="/dashboard/purchases/suppliers">
            <Button variant="outline">Proveedores</Button>
          </Link>
          <Link href="/dashboard/purchases/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nueva Orden
            </Button>
          </Link>
        </div>
      </div>

      <PurchasesTable purchases={purchases || []} />
    </div>
  )
}
