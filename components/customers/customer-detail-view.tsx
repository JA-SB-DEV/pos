"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Mail, Phone, MapPin, Edit, Building2, User } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import Link from "next/link"
import { CustomerEditDialog } from "./customer-edit-dialog"

interface Customer {
  id: string
  customer_code: string
  customer_type: string
  company_name?: string
  contact_name?: string
  email?: string
  phone?: string
  mobile?: string
  tax_id?: string
  address?: string
  city?: string
  state?: string
  postal_code?: string
  country?: string
  website?: string
  status: string
  credit_limit?: number
  payment_terms?: number
  notes?: string
  created_at: string
}

interface Invoice {
  id: string
  invoice_number: string
  invoice_date: string
  total_amount: number
  status: string
  payment_status: string
}

interface CustomerDetailViewProps {
  customer: Customer
  invoices: Invoice[]
}

export function CustomerDetailView({ customer, invoices }: CustomerDetailViewProps) {
  const router = useRouter()
  const [editDialogOpen, setEditDialogOpen] = useState(false)

  const isJuridico = customer.customer_type === "business"

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => router.push("/dashboard/customers")}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold">{isJuridico ? customer.company_name : customer.contact_name}</h1>
              <Badge variant={customer.status === "active" ? "default" : "secondary"}>
                {customer.status === "active" ? "Activo" : "Inactivo"}
              </Badge>
              <Badge variant={isJuridico ? "default" : "secondary"}>
                {isJuridico ? <Building2 className="h-3 w-3 mr-1" /> : <User className="h-3 w-3 mr-1" />}
                {isJuridico ? "Persona Jurídica" : "Persona Natural"}
              </Badge>
            </div>
            <p className="text-muted-foreground">Código: {customer.customer_code}</p>
          </div>
        </div>
        <Button onClick={() => setEditDialogOpen(true)}>
          <Edit className="h-4 w-4 mr-2" />
          Editar Cliente
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Información General */}
        <Card>
          <CardHeader>
            <CardTitle>Información General</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {isJuridico && customer.company_name && (
              <div>
                <p className="text-sm text-muted-foreground">Razón Social</p>
                <p className="font-medium">{customer.company_name}</p>
              </div>
            )}

            {customer.contact_name && (
              <div>
                <p className="text-sm text-muted-foreground">
                  {isJuridico ? "Representante Legal" : "Nombre Completo"}
                </p>
                <p className="font-medium">{customer.contact_name}</p>
              </div>
            )}

            {customer.tax_id && (
              <div>
                <p className="text-sm text-muted-foreground">{isJuridico ? "NIT" : "Cédula"}</p>
                <p className="font-medium">{customer.tax_id}</p>
              </div>
            )}

            {customer.email && (
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="font-medium">{customer.email}</p>
                </div>
              </div>
            )}

            {customer.phone && (
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Teléfono</p>
                  <p className="font-medium">{customer.phone}</p>
                </div>
              </div>
            )}

            {customer.mobile && (
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Móvil</p>
                  <p className="font-medium">{customer.mobile}</p>
                </div>
              </div>
            )}

            {isJuridico && customer.website && (
              <div>
                <p className="text-sm text-muted-foreground">Sitio Web</p>
                <a
                  href={customer.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-primary hover:underline"
                >
                  {customer.website}
                </a>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Dirección */}
        <Card>
          <CardHeader>
            <CardTitle>Dirección</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {customer.address && (
              <div className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground mt-1" />
                <div>
                  <p className="font-medium">{customer.address}</p>
                  {customer.city && customer.state && (
                    <p className="text-sm text-muted-foreground">
                      {customer.city}, {customer.state}
                    </p>
                  )}
                  {customer.postal_code && <p className="text-sm text-muted-foreground">CP: {customer.postal_code}</p>}
                  {customer.country && <p className="text-sm text-muted-foreground">{customer.country}</p>}
                </div>
              </div>
            )}

            {!customer.address && <p className="text-sm text-muted-foreground">No hay dirección registrada</p>}
          </CardContent>
        </Card>

        {/* Condiciones Comerciales */}
        <Card>
          <CardHeader>
            <CardTitle>Condiciones Comerciales</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Límite de Crédito</p>
              <p className="text-2xl font-bold">${(customer.credit_limit || 0).toLocaleString("es-CO")} COP</p>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">Plazo de Pago</p>
              <p className="font-medium">{customer.payment_terms || 30} días</p>
            </div>
          </CardContent>
        </Card>

        {/* Notas */}
        {customer.notes && (
          <Card>
            <CardHeader>
              <CardTitle>Notas</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm whitespace-pre-wrap">{customer.notes}</p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Historial de Facturas */}
      <Card>
        <CardHeader>
          <CardTitle>Historial de Facturas</CardTitle>
          <CardDescription>Últimas 10 facturas emitidas a este cliente</CardDescription>
        </CardHeader>
        <CardContent>
          {invoices.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No hay facturas registradas</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Número</TableHead>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Monto</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Pago</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoices.map((invoice) => (
                  <TableRow key={invoice.id}>
                    <TableCell className="font-medium">{invoice.invoice_number}</TableCell>
                    <TableCell>{new Date(invoice.invoice_date).toLocaleDateString("es-CO")}</TableCell>
                    <TableCell>${invoice.total_amount.toLocaleString("es-CO")}</TableCell>
                    <TableCell>
                      <Badge variant={invoice.status === "paid" ? "default" : "secondary"}>{invoice.status}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          invoice.payment_status === "paid"
                            ? "default"
                            : invoice.payment_status === "partial"
                              ? "secondary"
                              : "outline"
                        }
                      >
                        {invoice.payment_status === "paid"
                          ? "Pagado"
                          : invoice.payment_status === "partial"
                            ? "Parcial"
                            : "Pendiente"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Link href={`/dashboard/sales/invoice/${invoice.id}`}>
                        <Button variant="ghost" size="sm">
                          Ver
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <CustomerEditDialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} customer={customer} />
    </div>
  )
}
