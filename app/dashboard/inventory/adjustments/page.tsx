import { createServerClient } from "@/lib/supabase/server"
import { InventoryAdjustmentsTable } from "@/components/inventory/adjustments-table"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import Link from "next/link"

export default async function InventoryAdjustmentsPage() {
  const supabase = await createServerClient()

  const { data: adjustments } = await supabase
    .from("inventory_adjustments")
    .select("*, products(name, product_code), profiles(full_name)")
    .order("created_at", { ascending: false })
    .limit(100)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Ajustes de Inventario</h1>
          <p className="text-muted-foreground">Registra mermas, correcciones y ajustes</p>
        </div>
        <Link href="/dashboard/inventory/adjustments/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Nuevo Ajuste
          </Button>
        </Link>
      </div>

      <InventoryAdjustmentsTable adjustments={adjustments || []} />
    </div>
  )
}
