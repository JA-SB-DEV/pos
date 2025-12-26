"use client"

import { useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Eye } from "lucide-react"
import Link from "next/link"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface Invoice {
  id: string
  invoice_number: string
  customers: {
    company_name?: string
    contact_name?: string
  }
  invoice_date: string
  due_date: string
  total_amount: number
  paid_amount: number
  status: string
  payment_status: string
}

interface SalesTableProps {
  invoices: Invoice[]
}

export function SalesTable({ invoices }: SalesTableProps) {
  const [activeTab, setActiveTab] = useState("all")

  const filteredInvoices = invoices.filter((invoice) => {
    if (activeTab === "all") return true
    if (activeTab === "draft") return invoice.status === "draft"
    if (activeTab === "sent") return invoice.status === "sent"
    if (activeTab === "paid") return invoice.status === "paid"
    if (activeTab === "cancelled") return invoice.status === "cancelled"
    return true
  })

  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
      draft: { label: "Borrador", variant: "secondary" },
      sent: { label: "Enviada", variant: "default" },
      paid: { label: "Pagada", variant: "default" },
      cancelled: { label: "Cancelada", variant: "destructive" },
    }
    const config = statusMap[status] || { label: status, variant: "secondary" }
    return <Badge variant={config.variant}>{config.label}</Badge>
  }

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
      <TabsList>
        <TabsTrigger value="all">Todas</TabsTrigger>
        <TabsTrigger value="draft">Borradores</TabsTrigger>
        <TabsTrigger value="sent">Enviadas</TabsTrigger>
        <TabsTrigger value="paid">Pagadas</TabsTrigger>
        <TabsTrigger value="cancelled">Canceladas</TabsTrigger>
      </TabsList>

      <TabsContent value={activeTab} className="space-y-4">
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Número</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Fecha</TableHead>
                <TableHead>Vencimiento</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredInvoices.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground">
                    No hay facturas para mostrar
                  </TableCell>
                </TableRow>
              ) : (
                filteredInvoices.map((invoice) => (
                  <TableRow key={invoice.id}>
                    <TableCell className="font-medium">{invoice.invoice_number}</TableCell>
                    <TableCell>{invoice.customers?.company_name || invoice.customers?.contact_name || "N/A"}</TableCell>
                    <TableCell>{new Date(invoice.invoice_date).toLocaleDateString("es-CO")}</TableCell>
                    <TableCell>{new Date(invoice.due_date).toLocaleDateString("es-CO")}</TableCell>
                    <TableCell className="text-right">${invoice.total_amount.toLocaleString("es-CO")}</TableCell>
                    <TableCell>{getStatusBadge(invoice.status)}</TableCell>
                    <TableCell className="text-right">
                      <Link href={`/dashboard/sales/invoice/${invoice.id}`}>
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </TabsContent>
    </Tabs>
  )
}
