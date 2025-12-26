import { createServerClient } from "@/lib/supabase/server"
import { SuppliersTable } from "@/components/purchases/suppliers-table"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import Link from "next/link"

export default async function SuppliersPage() {
  const supabase = await createServerClient()

  const { data: suppliers, error } = await supabase
    .from("suppliers")
    .select("*")
    .order("created_at", { ascending: false })

  if (error) {
    console.error("[v0] Error loading suppliers:", error)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Proveedores</h1>
          <p className="text-muted-foreground">Gestiona tu base de proveedores</p>
        </div>
        <Button asChild>
          <Link href="/dashboard/purchases/suppliers/new">
            <Plus className="mr-2 h-4 w-4" />
            Nuevo Proveedor
          </Link>
        </Button>
      </div>

      <SuppliersTable suppliers={suppliers || []} />
    </div>
  )
}
