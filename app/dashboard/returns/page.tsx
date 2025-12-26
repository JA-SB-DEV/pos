import { createServerClient } from "@/lib/supabase/server"
import { ReturnsTable } from "@/components/returns/returns-table"
import { Button } from "@/components/ui/button"
import { ModuleHelpButton } from "@/components/ui/module-help-button"
import { Plus, TrendingDown, BarChart } from "lucide-react"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default async function ReturnsPage() {
  const supabase = await createServerClient()

  // Obtener todas las notas de crédito (devoluciones)
  const { data: creditNotes, error } = await supabase
    .from("credit_notes")
    .select(`
      *,
      customers(company_name, contact_name),
      sales_invoices(invoice_number),
      credit_note_items(quantity, total)
    `)
    .order("created_at", { ascending: false })

  // Calcular estadísticas
  const totalReturns = creditNotes?.length || 0
  const pendingReturns = creditNotes?.filter((cn) => cn.status === "pending").length || 0
  const totalAmount = creditNotes?.reduce((sum, cn) => sum + (cn.total_amount || 0), 0) || 0
  const totalItems =
    creditNotes?.reduce((sum, cn) => {
      const items = cn.credit_note_items as any[]
      return sum + (items?.reduce((itemSum, item) => itemSum + (item.quantity || 0), 0) || 0)
    }, 0) || 0

  if (error) {
    console.error("[v0] Error loading returns:", error)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Devoluciones</h1>
          <p className="text-muted-foreground">Gestiona las devoluciones y notas de crédito</p>
        </div>
        <div className="flex gap-2">
          <ModuleHelpButton moduleKey="returns" />
          <Link href="/dashboard/returns/reports">
            <Button variant="outline">
              <BarChart className="mr-2 h-4 w-4" />
              Reportes
            </Button>
          </Link>
          <Link href="/dashboard/returns/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nueva Devolución
            </Button>
          </Link>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Devoluciones</CardTitle>
            <TrendingDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalReturns}</div>
            <p className="text-xs text-muted-foreground">Todas las devoluciones</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pendientes</CardTitle>
            <TrendingDown className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingReturns}</div>
            <p className="text-xs text-muted-foreground">Por procesar</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monto Total</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${totalAmount.toLocaleString("es-CO", { minimumFractionDigits: 0 })}
            </div>
            <p className="text-xs text-muted-foreground">En devoluciones</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Items Devueltos</CardTitle>
            <TrendingDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalItems}</div>
            <p className="text-xs text-muted-foreground">Productos devueltos</p>
          </CardContent>
        </Card>
      </div>

      <ReturnsTable creditNotes={creditNotes || []} />
    </div>
  )
}
