import { createServerClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { ModuleHelpButton } from "@/components/ui/module-help-button"
import { Plus } from 'lucide-react'
import Link from "next/link"
import { SupplierPaymentsTable } from "@/components/supplier-payments/supplier-payments-table"

export default async function SupplierPaymentsPage() {
  const supabase = await createServerClient()

  const { data: payments, error } = await supabase
    .from("supplier_payments")
    .select(
      `
      *,
      suppliers(company_name),
      purchase_orders(order_number, total_amount, paid_amount)
    `,
    )
    .order("created_at", { ascending: false })

  if (error) {
    console.error("[v0] Error loading supplier payments:", error)
  }

  const { data: pendingOrders, error: pendingError } = await supabase
    .from("purchase_orders")
    .select("id, order_number, total_amount, paid_amount, status, suppliers(company_name)")
    .neq("status", "cancelled")
    .order("created_at", { ascending: false })

  if (pendingError) {
    console.error("[v0] Error loading pending orders:", pendingError)
  }

  const ordersWithPending =
    pendingOrders?.filter((order) => {
      const totalAmount = Number(order.total_amount) || 0
      const paidAmount = Number(order.paid_amount) || 0
      return paidAmount < totalAmount
    }) || []

  // Calcular resumen
  const totalPaid = payments?.reduce((sum, p) => sum + (p.status === "completed" ? Number(p.amount) : 0), 0) || 0
  const totalPendingAmount = ordersWithPending.reduce((sum, order) => {
    const totalAmount = Number(order.total_amount) || 0
    const paidAmount = Number(order.paid_amount) || 0
    return sum + (totalAmount - paidAmount)
  }, 0)

  console.log("[v0] Total payments:", payments?.length)
  console.log("[v0] Pending orders with balance:", ordersWithPending.length)
  console.log("[v0] Total pending amount:", totalPendingAmount)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Pagos a Proveedores</h1>
          <p className="text-muted-foreground">Gestiona los pagos de tus órdenes de compra</p>
        </div>
        <div className="flex gap-2">
          <ModuleHelpButton moduleKey="supplier_payments" />
          <Link href="/dashboard/supplier-payments/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nuevo Pago
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border bg-card p-6">
          <p className="text-sm font-medium text-muted-foreground">Total Pagado</p>
          <p className="text-2xl font-bold">${totalPaid.toLocaleString("es-CO")} COP</p>
        </div>
        <div className="rounded-lg border bg-card p-6">
          <p className="text-sm font-medium text-muted-foreground">Órdenes con Saldo Pendiente</p>
          <p className="text-2xl font-bold">{ordersWithPending.length}</p>
        </div>
        <div className="rounded-lg border bg-card p-6">
          <p className="text-sm font-medium text-muted-foreground">Monto Total Pendiente</p>
          <p className="text-2xl font-bold text-orange-600">${totalPendingAmount.toLocaleString("es-CO")} COP</p>
        </div>
      </div>

      {ordersWithPending.length > 0 && (
        <div className="rounded-lg border bg-orange-50 dark:bg-orange-950/20 p-4">
          <h3 className="font-semibold text-orange-900 dark:text-orange-100 mb-3">
            Órdenes de Compra con Saldo Pendiente ({ordersWithPending.length})
          </h3>
          <div className="space-y-2">
            {ordersWithPending.slice(0, 5).map((order) => {
              const totalAmount = Number(order.total_amount) || 0
              const paidAmount = Number(order.paid_amount) || 0
              const pending = totalAmount - paidAmount

              return (
                <div key={order.id} className="flex items-center justify-between bg-white dark:bg-gray-900 rounded p-3">
                  <div>
                    <p className="font-medium">{order.order_number}</p>
                    <p className="text-sm text-muted-foreground">{order.suppliers?.company_name}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-orange-600">${pending.toLocaleString("es-CO")}</p>
                    <p className="text-xs text-muted-foreground">
                      Pagado: ${paidAmount.toLocaleString("es-CO")} de ${totalAmount.toLocaleString("es-CO")}
                    </p>
                  </div>
                </div>
              )
            })}
            {ordersWithPending.length > 5 && (
              <p className="text-sm text-center text-muted-foreground pt-2">
                Y {ordersWithPending.length - 5} orden(es) más con saldo pendiente
              </p>
            )}
          </div>
        </div>
      )}

      <SupplierPaymentsTable payments={payments || []} />
    </div>
  )
}
