"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { createBrowserClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { ArrowLeft, Printer, CheckCircle2, Package, PackageCheck } from "lucide-react"
import { toast } from "sonner"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface PurchaseOrderData {
  id: string
  order_number: string
  supplier_id: string
  order_date: string
  expected_date: string
  received_date: string | null
  subtotal: number
  tax_amount: number
  total_amount: number
  status: string
  payment_status: string
  notes: string | null
  suppliers: {
    company_name: string
    contact_name: string
    email: string
    phone: string
    address: string
  }
  purchase_order_items: Array<{
    id: string
    product_id: string
    description: string
    quantity: number
    received_quantity: number | null
    unit_price: number
    tax_rate: number
    subtotal: number
    products: {
      name: string
      product_code: string
    }
  }>
}

interface ReceiveQuantities {
  [itemId: string]: number
}

export default function PurchaseOrderDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [order, setOrder] = useState<PurchaseOrderData | null>(null)
  const [loading, setLoading] = useState(true)
  const [receiving, setReceiving] = useState(false)
  const [showConfirmDialog, setShowConfirmDialog] = useState(false)
  const [showPartialReceiveDialog, setShowPartialReceiveDialog] = useState(false)
  const [receiveQuantities, setReceiveQuantities] = useState<ReceiveQuantities>({})

  useEffect(() => {
    loadOrder()
  }, [params.id])

  async function loadOrder() {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    if (!params.id || typeof params.id !== "string" || !uuidRegex.test(params.id)) {
      console.log("[v0] Invalid UUID detected, skipping query:", params.id)
      setLoading(false)
      return
    }

    const supabase = createBrowserClient()
    const { data, error } = await supabase
      .from("purchase_orders")
      .select(`
        *,
        suppliers (
          company_name,
          contact_name,
          email,
          phone,
          address
        ),
        purchase_order_items (
          id,
          product_id,
          description,
          quantity,
          received_quantity,
          unit_price,
          tax_rate,
          subtotal,
          products (
            name,
            product_code
          )
        )
      `)
      .eq("id", params.id)
      .single()

    if (error) {
      console.error("[v0] Error loading purchase order:", error)
      toast.error("Error al cargar la orden de compra")
    } else {
      setOrder(data)
      const initialQuantities: ReceiveQuantities = {}
      data.purchase_order_items.forEach((item: any) => {
        const pending = item.quantity - (item.received_quantity || 0)
        initialQuantities[item.id] = pending > 0 ? pending : 0
      })
      setReceiveQuantities(initialQuantities)
    }
    setLoading(false)
  }

  async function handlePartialReceive() {
    if (!order) return

    // Validar que al menos un item tenga cantidad a recibir
    const hasQuantityToReceive = Object.values(receiveQuantities).some((qty) => qty > 0)
    if (!hasQuantityToReceive) {
      toast.error("Debe ingresar al menos una cantidad a recibir")
      return
    }

    setReceiving(true)
    const supabase = createBrowserClient()

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()

      if (userError) {
        console.error("[v0] Error obteniendo usuario:", userError.message)
      }

      for (const item of order.purchase_order_items) {
        const quantityToReceive = receiveQuantities[item.id] || 0
        if (quantityToReceive <= 0) continue

        const currentReceived = item.received_quantity || 0
        const pendingQuantity = item.quantity - currentReceived

        // Validar que no se reciba más de lo pendiente
        if (quantityToReceive > pendingQuantity) {
          toast.error(`No puede recibir más de ${pendingQuantity} unidades de ${item.products.name}`)
          setReceiving(false)
          return
        }

        // Obtener stock actual del producto
        const { data: productData, error: productFetchError } = await supabase
          .from("products")
          .select("stock_quantity")
          .eq("id", item.product_id)
          .single()

        if (productFetchError) {
          console.error(
            "[v0] Error obteniendo producto:",
            productFetchError.message,
            productFetchError.code,
            productFetchError.details,
          )
          toast.error(`Error al obtener producto: ${productFetchError.message}`)
          throw productFetchError
        }

        const newStock = (productData.stock_quantity || 0) + quantityToReceive
        const newReceivedQuantity = currentReceived + quantityToReceive

        // Actualizar stock del producto
        const { error: stockError } = await supabase
          .from("products")
          .update({ stock_quantity: newStock })
          .eq("id", item.product_id)

        if (stockError) {
          console.error("[v0] Error actualizando stock:", stockError.message, stockError.code, stockError.details)
          toast.error(`Error al actualizar stock: ${stockError.message}`)
          throw stockError
        }

        // Actualizar cantidad recibida del item
        const { error: itemError } = await supabase
          .from("purchase_order_items")
          .update({ received_quantity: newReceivedQuantity })
          .eq("id", item.id)

        if (itemError) {
          console.error("[v0] Error actualizando item:", itemError.message, itemError.code, itemError.details)
          toast.error(`Error al actualizar item: ${itemError.message}`)
          throw itemError
        }

        const movementData: any = {
          product_id: item.product_id,
          movement_type: "purchase",
          quantity: quantityToReceive,
          previous_stock: productData.stock_quantity || 0,
          new_stock: newStock,
          unit_cost: item.unit_price,
          reference_id: order.id,
          reference_type: "purchase_order",
          notes: `Recepción parcial de orden ${order.order_number} - ${quantityToReceive} de ${item.quantity} unidades`,
        }

        // Solo agregar created_by si hay usuario autenticado
        if (user?.id) {
          movementData.created_by = user.id
        }

        const { error: movementError } = await supabase.from("inventory_movements").insert(movementData)

        if (movementError) {
          console.error(
            "[v0] Error creando movimiento de inventario:",
            movementError.message,
            movementError.code,
            movementError.details,
          )
          // No lanzar error, solo registrar - el movimiento es secundario
        }
      }

      // Verificar si todos los items están completamente recibidos
      const { data: updatedItems, error: fetchItemsError } = await supabase
        .from("purchase_order_items")
        .select("quantity, received_quantity")
        .eq("order_id", order.id)

      if (fetchItemsError) {
        console.error("[v0] Error obteniendo items actualizados:", fetchItemsError.message)
      }

      const allReceived = updatedItems?.every((item) => (item.received_quantity || 0) >= item.quantity)
      const someReceived = updatedItems?.some((item) => (item.received_quantity || 0) > 0)

      // Actualizar estado de la orden
      let newStatus = order.status
      if (allReceived) {
        newStatus = "received"
      } else if (someReceived) {
        newStatus = "partial"
      }

      const updateData: any = { status: newStatus }
      if (allReceived) {
        updateData.received_date = new Date().toISOString().split("T")[0]
      }

      const { error: orderError } = await supabase.from("purchase_orders").update(updateData).eq("id", order.id)

      if (orderError) {
        console.error("[v0] Error actualizando orden:", orderError.message, orderError.code, orderError.details)
        toast.error(`Error al actualizar orden: ${orderError.message}`)
        throw orderError
      }

      toast.success(
        allReceived
          ? "Orden completamente recibida y stock actualizado"
          : "Recepción parcial registrada y stock actualizado",
      )
      setShowPartialReceiveDialog(false)
      setReceiveQuantities({})
      loadOrder()
    } catch (error: any) {
      console.error("[v0] Error en recepción parcial:", error?.message || error)
      if (!error?.message) {
        toast.error("Error al procesar la recepción parcial. Revise la consola para más detalles.")
      }
    } finally {
      setReceiving(false)
    }
  }

  async function handleMarkAsReceived() {
    if (!order) return

    setReceiving(true)
    const supabase = createBrowserClient()

    try {
      const { error: orderError } = await supabase
        .from("purchase_orders")
        .update({
          status: "received",
          received_date: new Date().toISOString().split("T")[0],
        })
        .eq("id", order.id)

      if (orderError) throw orderError

      for (const item of order.purchase_order_items) {
        const pendingQuantity = item.quantity - (item.received_quantity || 0)
        if (pendingQuantity <= 0) continue

        const { data: productData, error: productFetchError } = await supabase
          .from("products")
          .select("stock_quantity")
          .eq("id", item.product_id)
          .single()

        if (productFetchError) throw productFetchError

        const newStock = (productData.stock_quantity || 0) + pendingQuantity

        const { error: stockError } = await supabase
          .from("products")
          .update({ stock_quantity: newStock })
          .eq("id", item.product_id)

        if (stockError) throw stockError

        const { error: itemError } = await supabase
          .from("purchase_order_items")
          .update({ received_quantity: item.quantity })
          .eq("id", item.id)

        if (itemError) throw itemError

        const {
          data: { user },
        } = await supabase.auth.getUser()

        const { error: movementError } = await supabase.from("inventory_movements").insert({
          product_id: item.product_id,
          movement_type: "purchase",
          quantity: pendingQuantity,
          previous_stock: productData.stock_quantity,
          new_stock: newStock,
          unit_cost: item.unit_price,
          reference_id: order.id,
          reference_type: "purchase_order",
          notes: `Recepción completa de orden ${order.order_number}`,
          created_by: user?.id || null,
        })

        if (movementError) {
          console.error("[v0] Error creating inventory movement:", movementError)
        }
      }

      toast.success("Orden marcada como recibida y stock actualizado correctamente")
      setShowConfirmDialog(false)
      loadOrder()
    } catch (error) {
      console.error("[v0] Error marking order as received:", error)
      toast.error("Error al marcar la orden como recibida")
    } finally {
      setReceiving(false)
    }
  }

  const handlePrint = () => {
    window.print()
  }

  const getReceiptProgress = () => {
    if (!order) return { received: 0, total: 0, percentage: 0 }
    const total = order.purchase_order_items.reduce((sum, item) => sum + item.quantity, 0)
    const received = order.purchase_order_items.reduce((sum, item) => sum + (item.received_quantity || 0), 0)
    return { received, total, percentage: total > 0 ? (received / total) * 100 : 0 }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent mb-4" />
          <p className="text-muted-foreground">Cargando orden de compra...</p>
        </div>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <p className="text-muted-foreground">Orden de compra no encontrada</p>
          <Button onClick={() => router.push("/dashboard/purchases")} className="mt-4">
            Volver a Compras
          </Button>
        </div>
      </div>
    )
  }

  const statusColors = {
    draft: "bg-gray-100 text-gray-800",
    sent: "bg-blue-100 text-blue-800",
    partial: "bg-yellow-100 text-yellow-800",
    received: "bg-green-100 text-green-800",
    cancelled: "bg-red-100 text-red-800",
  }

  const statusLabels = {
    draft: "Borrador",
    sent: "Enviada",
    partial: "Recepción Parcial",
    received: "Recibida",
    cancelled: "Cancelada",
  }

  const canReceive = order.status !== "received" && order.status !== "cancelled"
  const progress = getReceiptProgress()

  return (
    <>
      <div className="space-y-6">
        {/* Header con acciones - NO SE IMPRIME */}
        <div className="flex items-center justify-between print:hidden">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" onClick={() => router.push("/dashboard/purchases")}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold">Orden de Compra {order.order_number}</h1>
              <p className="text-muted-foreground">
                Proveedor: {order.suppliers.company_name || order.suppliers.contact_name}
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <Button onClick={handlePrint} variant="outline">
              <Printer className="h-4 w-4 mr-2" />
              Imprimir
            </Button>
            {canReceive && (
              <>
                <Button onClick={() => setShowPartialReceiveDialog(true)} variant="outline" disabled={receiving}>
                  <Package className="h-4 w-4 mr-2" />
                  Recepción Parcial
                </Button>
                <Button onClick={() => setShowConfirmDialog(true)} disabled={receiving}>
                  <PackageCheck className="h-4 w-4 mr-2" />
                  {receiving ? "Procesando..." : "Recibir Todo"}
                </Button>
              </>
            )}
          </div>
        </div>

        {canReceive && progress.total > 0 && (
          <div className="bg-muted/50 rounded-lg p-4 print:hidden">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Progreso de Recepción</span>
              <span className="text-sm text-muted-foreground">
                {progress.received} de {progress.total} unidades ({progress.percentage.toFixed(0)}%)
              </span>
            </div>
            <Progress value={progress.percentage} className="h-2" />
          </div>
        )}

        {/* Contenido imprimible */}
        <div className="bg-white p-8 print:p-8">
          {/* Encabezado de la orden */}
          <div className="flex justify-between items-start mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900">Kyros ERP</h2>
              <p className="text-gray-600 mt-2">Sistema de Gestión Empresarial</p>
            </div>
            <div className="text-right">
              <h3 className="text-2xl font-bold text-gray-900">ORDEN DE COMPRA</h3>
              <p className="text-gray-600 mt-1">#{order.order_number}</p>
              <span
                className={`inline-block px-3 py-1 rounded-full text-sm font-medium mt-2 ${
                  statusColors[order.status as keyof typeof statusColors]
                }`}
              >
                {statusLabels[order.status as keyof typeof statusLabels]}
              </span>
            </div>
          </div>

          <Separator className="mb-8" />

          {/* Información del proveedor y fechas */}
          <div className="grid grid-cols-2 gap-8 mb-8">
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Proveedor:</h4>
              <p className="text-gray-800 font-medium">
                {order.suppliers.company_name || order.suppliers.contact_name}
              </p>
              {order.suppliers.contact_name && order.suppliers.company_name && (
                <p className="text-gray-600">{order.suppliers.contact_name}</p>
              )}
              <p className="text-gray-600">{order.suppliers.email}</p>
              <p className="text-gray-600">{order.suppliers.phone}</p>
              {order.suppliers.address && <p className="text-gray-600 mt-2">{order.suppliers.address}</p>}
            </div>
            <div>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="font-semibold text-gray-900">Fecha de orden:</span>
                  <span className="text-gray-800">{new Date(order.order_date).toLocaleDateString("es-CO")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-semibold text-gray-900">Fecha esperada:</span>
                  <span className="text-gray-800">{new Date(order.expected_date).toLocaleDateString("es-CO")}</span>
                </div>
                {order.received_date && (
                  <div className="flex justify-between">
                    <span className="font-semibold text-gray-900">Fecha recibida:</span>
                    <span className="text-gray-800">{new Date(order.received_date).toLocaleDateString("es-CO")}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Tabla de productos */}
          <div className="mb-8">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-gray-300">
                  <th className="text-left py-3 font-semibold text-gray-900">Producto</th>
                  <th className="text-right py-3 font-semibold text-gray-900">Cantidad</th>
                  <th className="text-right py-3 font-semibold text-gray-900">Recibido</th>
                  <th className="text-right py-3 font-semibold text-gray-900">Pendiente</th>
                  <th className="text-right py-3 font-semibold text-gray-900">Precio Unit.</th>
                  <th className="text-right py-3 font-semibold text-gray-900">IVA</th>
                  <th className="text-right py-3 font-semibold text-gray-900">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {order.purchase_order_items.map((item) => {
                  const received = item.received_quantity || 0
                  const pending = item.quantity - received
                  const itemProgress = (received / item.quantity) * 100

                  return (
                    <tr key={item.id} className="border-b border-gray-200">
                      <td className="py-3">
                        <p className="font-medium text-gray-900">{item.products.name}</p>
                        <p className="text-sm text-gray-600">{item.description}</p>
                        <div className="mt-1 print:hidden">
                          <Progress value={itemProgress} className="h-1" />
                        </div>
                      </td>
                      <td className="text-right py-3 text-gray-800">{item.quantity}</td>
                      <td className="text-right py-3">
                        <span className={received > 0 ? "text-green-600 font-medium" : "text-gray-400"}>
                          {received}
                        </span>
                      </td>
                      <td className="text-right py-3">
                        <span className={pending > 0 ? "text-orange-600 font-medium" : "text-green-600"}>
                          {pending}
                        </span>
                      </td>
                      <td className="text-right py-3 text-gray-800">${item.unit_price.toLocaleString("es-CO")}</td>
                      <td className="text-right py-3 text-gray-800">{item.tax_rate}%</td>
                      <td className="text-right py-3 text-gray-800">${item.subtotal.toLocaleString("es-CO")}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Totales */}
          <div className="flex justify-end mb-8">
            <div className="w-80 space-y-2">
              <div className="flex justify-between text-gray-800">
                <span>Subtotal:</span>
                <span className="font-medium">${order.subtotal.toLocaleString("es-CO")}</span>
              </div>
              <div className="flex justify-between text-gray-800">
                <span>IVA (19%):</span>
                <span className="font-medium">${order.tax_amount.toLocaleString("es-CO")}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-lg font-bold text-gray-900">
                <span>Total:</span>
                <span>${order.total_amount.toLocaleString("es-CO")} COP</span>
              </div>
            </div>
          </div>

          {/* Notas */}
          {order.notes && (
            <div className="mt-8">
              <h4 className="font-semibold text-gray-900 mb-2">Notas:</h4>
              <p className="text-gray-600 whitespace-pre-wrap">{order.notes}</p>
            </div>
          )}

          {/* Pie de página */}
          <div className="mt-12 pt-8 border-t border-gray-200 text-center text-sm text-gray-600">
            <p>Orden de compra generada por Kyros ERP</p>
            <p className="mt-1">Para cualquier consulta, contáctenos en compras@kyroserp.com</p>
          </div>
        </div>
      </div>

      <Dialog open={showPartialReceiveDialog} onOpenChange={setShowPartialReceiveDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Recepción Parcial de Mercancía</DialogTitle>
            <DialogDescription>
              Ingrese la cantidad a recibir de cada producto. El stock se actualizará automáticamente.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 max-h-96 overflow-y-auto">
            {order?.purchase_order_items.map((item) => {
              const currentReceived = item.received_quantity || 0
              const pendingQuantity = item.quantity - currentReceived

              if (pendingQuantity <= 0) {
                return (
                  <div key={item.id} className="p-3 bg-green-50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                      <span className="font-medium text-green-800">{item.products.name}</span>
                      <span className="text-sm text-green-600">- Completamente recibido</span>
                    </div>
                  </div>
                )
              }

              return (
                <div key={item.id} className="p-4 border rounded-lg space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium">{item.products.name}</p>
                      <p className="text-sm text-muted-foreground">{item.products.product_code}</p>
                    </div>
                    <div className="text-right text-sm">
                      <p>
                        Ordenado: <span className="font-medium">{item.quantity}</span>
                      </p>
                      <p>
                        Recibido: <span className="text-green-600">{currentReceived}</span>
                      </p>
                      <p>
                        Pendiente: <span className="text-orange-600">{pendingQuantity}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <Label htmlFor={`qty-${item.id}`} className="whitespace-nowrap">
                      Cantidad a recibir:
                    </Label>
                    <Input
                      id={`qty-${item.id}`}
                      type="number"
                      min="0"
                      max={pendingQuantity}
                      value={receiveQuantities[item.id] || 0}
                      onChange={(e) => {
                        const value = Math.min(Math.max(0, Number.parseInt(e.target.value) || 0), pendingQuantity)
                        setReceiveQuantities((prev) => ({
                          ...prev,
                          [item.id]: value,
                        }))
                      }}
                      className="w-24"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setReceiveQuantities((prev) => ({
                          ...prev,
                          [item.id]: pendingQuantity,
                        }))
                      }}
                    >
                      Recibir todo ({pendingQuantity})
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPartialReceiveDialog(false)} disabled={receiving}>
              Cancelar
            </Button>
            <Button onClick={handlePartialReceive} disabled={receiving}>
              {receiving ? "Procesando..." : "Confirmar Recepción"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Diálogo de confirmación para recibir todo */}
      <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Confirmar recepción completa de mercancía?</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div>
                Esta acción marcará la orden como completamente recibida y actualizará automáticamente el stock de todos
                los productos pendientes. Esta operación no se puede deshacer.
                <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                  <div className="text-sm font-medium text-blue-900 mb-2">Se actualizará el stock de:</div>
                  <ul className="text-sm text-blue-800 space-y-1">
                    {order?.purchase_order_items
                      .filter((item) => item.quantity - (item.received_quantity || 0) > 0)
                      .map((item) => (
                        <li key={item.id}>
                          • {item.products.name}: +{item.quantity - (item.received_quantity || 0)} unidades
                        </li>
                      ))}
                  </ul>
                </div>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={receiving}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleMarkAsReceived} disabled={receiving}>
              {receiving ? "Procesando..." : "Confirmar Recepción Completa"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
