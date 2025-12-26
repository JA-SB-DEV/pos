import { createServerClient } from "@/lib/supabase/server"
import { NewSupplierPaymentForm } from "@/components/supplier-payments/new-supplier-payment-form"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export default async function NewSupplierPaymentPage() {
  const supabase = await createServerClient()

  // Obtener órdenes de compra con saldo pendiente
  const { data: purchaseOrders } = await supabase
    .from("purchase_orders")
    .select("*, suppliers(company_name)")
    .in("payment_status", ["pending", "partial"])
    .eq("status", "received")
    .order("order_date", { ascending: false })

  // Obtener proveedores
  const { data: suppliers } = await supabase.from("suppliers").select("*").eq("status", "active").order("company_name")

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/supplier-payments">
          <Button variant="outline" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">Nuevo Pago a Proveedor</h1>
          <p className="text-muted-foreground">Registra un nuevo pago a un proveedor</p>
        </div>
      </div>

      <NewSupplierPaymentForm purchaseOrders={purchaseOrders || []} suppliers={suppliers || []} />
    </div>
  )
}
