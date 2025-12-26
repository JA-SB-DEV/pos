import { createServerClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Pencil, Building2, User, Mail, Phone, MapPin, FileText, CreditCard } from "lucide-react"
import Link from "next/link"

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function SupplierDetailPage({ params }: PageProps) {
  const { id } = await params
  const supabase = await createServerClient()

  const { data: supplier, error } = await supabase.from("suppliers").select("*").eq("id", id).single()

  if (error || !supplier) {
    notFound()
  }

  // Obtener órdenes de compra del proveedor
  const { data: orders } = await supabase
    .from("purchase_orders")
    .select("id, order_number, order_date, total_amount, status, payment_status")
    .eq("supplier_id", id)
    .order("order_date", { ascending: false })
    .limit(10)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" asChild>
            <Link href="/dashboard/purchases/suppliers">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold">{supplier.company_name}</h1>
            <p className="text-muted-foreground">Código: {supplier.supplier_code}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={supplier.status === "active" ? "default" : "secondary"}>
            {supplier.status === "active" ? "Activo" : "Inactivo"}
          </Badge>
          <Button asChild>
            <Link href={`/dashboard/purchases/suppliers/${id}/edit`}>
              <Pencil className="mr-2 h-4 w-4" />
              Editar
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Información de la Empresa
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Empresa</p>
                <p className="font-medium">{supplier.company_name}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">NIT/RUT</p>
                <p className="font-medium">{supplier.tax_id || "No registrado"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Sitio Web</p>
                <p className="font-medium">{supplier.website || "No registrado"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Términos de Pago</p>
                <p className="font-medium">
                  {supplier.payment_terms ? `${supplier.payment_terms} días` : "No definido"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Información de Contacto
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Nombre de Contacto</p>
                <p className="font-medium">{supplier.contact_name || "No registrado"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <Mail className="h-3 w-3" /> Email
                </p>
                <p className="font-medium">{supplier.email || "No registrado"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <Phone className="h-3 w-3" /> Teléfono
                </p>
                <p className="font-medium">{supplier.phone || "No registrado"}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Dirección
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="font-medium">{supplier.address || "No registrada"}</p>
            <p className="text-muted-foreground">
              {[supplier.city, supplier.state, supplier.postal_code].filter(Boolean).join(", ")}
            </p>
            <p className="text-muted-foreground">{supplier.country || ""}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Notas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">{supplier.notes || "Sin notas adicionales"}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Últimas Órdenes de Compra
          </CardTitle>
          <CardDescription>Historial de compras recientes con este proveedor</CardDescription>
        </CardHeader>
        <CardContent>
          {orders && orders.length > 0 ? (
            <div className="rounded-md border">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="p-3 text-left text-sm font-medium">Número</th>
                    <th className="p-3 text-left text-sm font-medium">Fecha</th>
                    <th className="p-3 text-left text-sm font-medium">Total</th>
                    <th className="p-3 text-left text-sm font-medium">Estado</th>
                    <th className="p-3 text-left text-sm font-medium">Pago</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id} className="border-b">
                      <td className="p-3">
                        <Link
                          href={`/dashboard/purchases/order/${order.id}`}
                          className="text-primary hover:underline font-medium"
                        >
                          {order.order_number}
                        </Link>
                      </td>
                      <td className="p-3">{new Date(order.order_date).toLocaleDateString()}</td>
                      <td className="p-3">${order.total_amount?.toLocaleString()}</td>
                      <td className="p-3">
                        <Badge variant={order.status === "received" ? "default" : "secondary"}>
                          {order.status === "received"
                            ? "Recibido"
                            : order.status === "pending"
                              ? "Pendiente"
                              : order.status === "cancelled"
                                ? "Cancelado"
                                : order.status}
                        </Badge>
                      </td>
                      <td className="p-3">
                        <Badge variant={order.payment_status === "paid" ? "default" : "outline"}>
                          {order.payment_status === "paid"
                            ? "Pagado"
                            : order.payment_status === "partial"
                              ? "Parcial"
                              : "Pendiente"}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8">
              No hay órdenes de compra registradas con este proveedor
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
