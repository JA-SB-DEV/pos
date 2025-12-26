import { createServerClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { formatCurrency } from "@/lib/currency"
import { ArrowLeft, Download, DollarSign } from "lucide-react"
import Link from "next/link"

export default async function CreditAgreementPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createServerClient()

  // Obtener acuerdo con cliente
  const { data: agreement } = await supabase
    .from("credit_agreements")
    .select(`
      *,
      customer:customers(*),
      invoice:sales_invoices(invoice_number, invoice_date)
    `)
    .eq("id", id)
    .single()

  if (!agreement) {
    notFound()
  }

  // Obtener cuotas
  const { data: installments } = await supabase
    .from("credit_installments")
    .select("*")
    .eq("agreement_id", id)
    .order("installment_number", { ascending: true })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Link href={`/dashboard/customers/credit/${agreement.customer_id}`}>
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <h1 className="text-3xl font-bold">Acuerdo de Crédito</h1>
          </div>
          <p className="text-muted-foreground">{agreement.agreement_number}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Descargar PDF
          </Button>
        </div>
      </div>

      {/* Información del Acuerdo */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Información del Cliente</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Cliente:</span>
              <span className="font-medium">{agreement.customer.company_name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">NIT/CC:</span>
              <span className="font-medium">{agreement.customer.tax_id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Email:</span>
              <span className="font-medium">{agreement.customer.email}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Detalles del Crédito</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Factura:</span>
              <span className="font-medium">{agreement.invoice?.invoice_number || "N/A"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Fecha del Acuerdo:</span>
              <span className="font-medium">{new Date(agreement.agreement_date).toLocaleDateString("es-CO")}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Tasa de Interés:</span>
              <span className="font-medium">{agreement.interest_rate}% anual</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Frecuencia:</span>
              <span className="font-medium">
                {agreement.installment_frequency === "monthly" && "Mensual"}
                {agreement.installment_frequency === "biweekly" && "Quincenal"}
                {agreement.installment_frequency === "weekly" && "Semanal"}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Resumen Financiero */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Monto Total</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(agreement.total_amount, "COP")}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Total Intereses</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {formatCurrency(Number(agreement.total_amount) * (Number(agreement.interest_rate) / 100), "COP")}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Cuota</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(agreement.installment_amount, "COP")}</div>
            <p className="text-xs text-muted-foreground mt-1">{agreement.number_of_installments} cuotas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Saldo Pendiente</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{formatCurrency(agreement.remaining_amount, "COP")}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {agreement.paid_installments} de {agreement.number_of_installments} pagadas
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabla de Cuotas */}
      <Card>
        <CardHeader>
          <CardTitle>Plan de Pagos</CardTitle>
          <CardDescription>Detalle de todas las cuotas del acuerdo</CardDescription>
        </CardHeader>
        <CardContent>
          {!installments || installments.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No hay cuotas registradas</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Cuota</TableHead>
                  <TableHead>Fecha de Vencimiento</TableHead>
                  <TableHead>Capital</TableHead>
                  <TableHead>Interés</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Pagado</TableHead>
                  <TableHead>Saldo</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {installments.map((installment) => {
                  const isOverdue = installment.status === "pending" && new Date(installment.due_date) < new Date()

                  return (
                    <TableRow key={installment.id}>
                      <TableCell className="font-medium">#{installment.installment_number}</TableCell>
                      <TableCell>{new Date(installment.due_date).toLocaleDateString("es-CO")}</TableCell>
                      <TableCell>{formatCurrency(installment.capital_amount, "COP")}</TableCell>
                      <TableCell>{formatCurrency(installment.interest_amount, "COP")}</TableCell>
                      <TableCell>{formatCurrency(installment.total_amount, "COP")}</TableCell>
                      <TableCell>{formatCurrency(installment.paid_amount, "COP")}</TableCell>
                      <TableCell>{formatCurrency(installment.remaining_amount, "COP")}</TableCell>
                      <TableCell>
                        <Badge
                          variant={installment.status === "paid" ? "default" : isOverdue ? "destructive" : "secondary"}
                        >
                          {installment.status === "paid" && "Pagada"}
                          {installment.status === "pending" && !isOverdue && "Pendiente"}
                          {installment.status === "pending" && isOverdue && "Vencida"}
                          {installment.status === "partial" && "Parcial"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {installment.status !== "paid" && (
                          <Button variant="ghost" size="sm">
                            <DollarSign className="h-4 w-4" />
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
