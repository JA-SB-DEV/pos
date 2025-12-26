import { createServerClient } from "@/lib/supabase/server"
import { notFound } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { formatCurrency } from "@/lib/currency"
import { ArrowLeft, FileText, Download } from 'lucide-react'
import Link from "next/link"

export default async function CustomerCreditPage({ params }: { params: { id: string } }) {
  const supabase = await createServerClient()

  // Obtener cliente
  const { data: customer } = await supabase
    .from("customers")
    .select("*")
    .eq("id", params.id)
    .single()

  if (!customer) {
    notFound()
  }

  // Obtener acuerdos de crédito activos
  const { data: agreements } = await supabase
    .from("credit_agreements")
    .select(`
      *,
      invoice:sales_invoices(invoice_number)
    `)
    .eq("customer_id", params.id)
    .order("created_at", { ascending: false })

  // Calcular totales
  const totalCreditUsed = agreements?.reduce((sum, a) => sum + Number(a.remaining_amount), 0) || 0
  const creditAvailable = Number(customer.credit_limit) - totalCreditUsed

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Link href={`/dashboard/customers/${params.id}`}>
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <h1 className="text-3xl font-bold">Gestión de Crédito</h1>
          </div>
          <p className="text-muted-foreground">{customer.company_name}</p>
        </div>
      </div>

      {/* Resumen de Crédito */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Límite de Crédito</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(customer.credit_limit, 'COP')}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Crédito Utilizado</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{formatCurrency(totalCreditUsed, 'COP')}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Crédito Disponible</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(creditAvailable, 'COP')}</div>
          </CardContent>
        </Card>
      </div>

      {/* Lista de Acuerdos de Crédito */}
      <Card>
        <CardHeader>
          <CardTitle>Acuerdos de Crédito</CardTitle>
          <CardDescription>Historial de créditos otorgados al cliente</CardDescription>
        </CardHeader>
        <CardContent>
          {!agreements || agreements.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No hay acuerdos de crédito registrados</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Número</TableHead>
                  <TableHead>Factura</TableHead>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Monto Total</TableHead>
                  <TableHead>Cuotas</TableHead>
                  <TableHead>Frecuencia</TableHead>
                  <TableHead>Saldo Pendiente</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {agreements.map((agreement) => (
                  <TableRow key={agreement.id}>
                    <TableCell className="font-medium">{agreement.agreement_number}</TableCell>
                    <TableCell>
                      {agreement.invoice?.invoice_number || 'N/A'}
                    </TableCell>
                    <TableCell>{new Date(agreement.agreement_date).toLocaleDateString('es-CO')}</TableCell>
                    <TableCell>{formatCurrency(agreement.total_amount, 'COP')}</TableCell>
                    <TableCell>
                      {agreement.paid_installments}/{agreement.number_of_installments}
                    </TableCell>
                    <TableCell>
                      {agreement.installment_frequency === 'monthly' && 'Mensual'}
                      {agreement.installment_frequency === 'biweekly' && 'Quincenal'}
                      {agreement.installment_frequency === 'weekly' && 'Semanal'}
                    </TableCell>
                    <TableCell>{formatCurrency(agreement.remaining_amount, 'COP')}</TableCell>
                    <TableCell>
                      <Badge 
                        variant={
                          agreement.status === 'completed' ? 'default' : 
                          agreement.status === 'active' ? 'secondary' : 
                          'destructive'
                        }
                      >
                        {agreement.status === 'completed' && 'Completado'}
                        {agreement.status === 'active' && 'Activo'}
                        {agreement.status === 'defaulted' && 'En Mora'}
                        {agreement.status === 'cancelled' && 'Cancelado'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Link href={`/dashboard/customers/credit/agreement/${agreement.id}`}>
                          <Button variant="ghost" size="sm">
                            <FileText className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Button variant="ghost" size="sm">
                          <Download className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
