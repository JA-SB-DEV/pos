import { createServerClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart, Package, TrendingDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export default async function ReturnsReportsPage() {
  const supabase = await createServerClient()

  const { data: creditNotes } = await supabase.from("credit_notes").select(`
      *,
      credit_note_items(quantity, total),
      customers(company_name, contact_name)
    `)

  const returnsByReason = creditNotes?.reduce((acc: any, note) => {
    const reason = note.reason || "other"
    if (!acc[reason]) {
      acc[reason] = { count: 0, total: 0, items: 0 }
    }
    acc[reason].count++
    acc[reason].total += note.total_amount || 0
    acc[reason].items += note.credit_note_items?.reduce((sum: number, item: any) => sum + (item.quantity || 0), 0) || 0
    return acc
  }, {})

  const returnsByMonth = creditNotes?.reduce((acc: any, note) => {
    const month = new Date(note.created_at).toLocaleDateString("es", { month: "long", year: "numeric" })
    if (!acc[month]) {
      acc[month] = { count: 0, total: 0 }
    }
    acc[month].count++
    acc[month].total += note.total_amount || 0
    return acc
  }, {})

  const topCustomersWithReturns = Object.entries(
    creditNotes?.reduce((acc: any, note) => {
      const customerName = note.customers?.company_name || note.customers?.contact_name || "N/A"
      if (!acc[customerName]) {
        acc[customerName] = { count: 0, total: 0 }
      }
      acc[customerName].count++
      acc[customerName].total += note.total_amount || 0
      return acc
    }, {}) || {},
  )
    .sort(([, a]: any, [, b]: any) => b.count - a.count)
    .slice(0, 5)

  const getReasonLabel = (reason: string) => {
    switch (reason) {
      case "defective":
        return "Defectuoso"
      case "damaged":
        return "Dañado"
      case "wrong_item":
        return "Producto Incorrecto"
      case "not_as_described":
        return "No como se describe"
      case "customer_request":
        return "Solicitud del cliente"
      case "other":
        return "Otro"
      default:
        return reason
    }
  }

  const getReasonColor = (reason: string) => {
    const colors: Record<string, string> = {
      defective: "bg-red-100 text-red-800",
      wrong_item: "bg-orange-100 text-orange-800",
      damaged: "bg-yellow-100 text-yellow-800",
      not_as_described: "bg-blue-100 text-blue-800",
      customer_request: "bg-purple-100 text-purple-800",
      other: "bg-gray-100 text-gray-800",
    }
    return colors[reason] || "bg-gray-100 text-gray-800"
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/returns">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">Reportes de Devoluciones</h1>
          <p className="text-muted-foreground">Análisis y métricas de devoluciones</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart className="h-5 w-5" />
              Devoluciones por Motivo
            </CardTitle>
            <CardDescription>Análisis de los motivos más comunes</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(returnsByReason || {}).map(([reason, data]: any) => (
                <div key={reason} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-4 flex-1">
                    <Badge className={getReasonColor(reason)}>{getReasonLabel(reason)}</Badge>
                    <div className="space-y-1">
                      <div className="text-sm text-muted-foreground">
                        {data.count} devoluciones • {data.items} items
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold">
                      ${data.total.toLocaleString("es-CO", { minimumFractionDigits: 0 })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingDown className="h-5 w-5" />
              Devoluciones por Mes
            </CardTitle>
            <CardDescription>Tendencia temporal de devoluciones</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(returnsByMonth || {})
                .slice(0, 6)
                .reverse()
                .map(([month, data]: any) => (
                  <div key={month} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium capitalize">{month}</p>
                      <p className="text-sm text-muted-foreground">{data.count} devoluciones</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold">
                        ${data.total.toLocaleString("es-CO", { minimumFractionDigits: 0 })}
                      </p>
                    </div>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Top Clientes con Devoluciones
            </CardTitle>
            <CardDescription>Clientes con mayor cantidad de devoluciones</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topCustomersWithReturns.map(([customer, data]: any, index: number) => (
                <div key={customer} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-4 flex-1">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-bold">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium">{customer}</p>
                      <p className="text-sm text-muted-foreground">{data.count} devoluciones</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold">
                      ${data.total.toLocaleString("es-CO", { minimumFractionDigits: 0 })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
