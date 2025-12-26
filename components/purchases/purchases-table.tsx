"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"

interface Purchase {
  id: string
  order_number: string
  suppliers: {
    company_name: string
  }
  order_date: string
  expected_date: string
  total_amount: number
  status: string
}

interface PurchasesTableProps {
  purchases: Purchase[]
}

export function PurchasesTable({ purchases }: PurchasesTableProps) {
  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
      draft: { label: "Borrador", variant: "secondary" },
      sent: { label: "Enviada", variant: "default" },
      received: { label: "Recibida", variant: "default" },
      cancelled: { label: "Cancelada", variant: "destructive" },
    }
    const config = statusMap[status] || { label: status, variant: "secondary" }
    return <Badge variant={config.variant}>{config.label}</Badge>
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Número</TableHead>
            <TableHead>Proveedor</TableHead>
            <TableHead>Fecha Orden</TableHead>
            <TableHead>Entrega Esperada</TableHead>
            <TableHead className="text-right">Total</TableHead>
            <TableHead>Estado</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {purchases.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="text-center text-muted-foreground">
                No hay órdenes de compra
              </TableCell>
            </TableRow>
          ) : (
            purchases.map((purchase) => (
              <TableRow key={purchase.id} className="cursor-pointer hover:bg-muted/50">
                <TableCell className="font-medium">
                  <Link href={`/dashboard/purchases/order/${purchase.id}`} className="block">
                    {purchase.order_number}
                  </Link>
                </TableCell>
                <TableCell>
                  <Link href={`/dashboard/purchases/order/${purchase.id}`} className="block">
                    {purchase.suppliers?.company_name}
                  </Link>
                </TableCell>
                <TableCell>
                  <Link href={`/dashboard/purchases/order/${purchase.id}`} className="block">
                    {new Date(purchase.order_date).toLocaleDateString("es-CO")}
                  </Link>
                </TableCell>
                <TableCell>
                  <Link href={`/dashboard/purchases/order/${purchase.id}`} className="block">
                    {new Date(purchase.expected_date).toLocaleDateString("es-CO")}
                  </Link>
                </TableCell>
                <TableCell className="text-right">
                  <Link href={`/dashboard/purchases/order/${purchase.id}`} className="block">
                    ${purchase.total_amount.toLocaleString("es-CO")}
                  </Link>
                </TableCell>
                <TableCell>
                  <Link href={`/dashboard/purchases/order/${purchase.id}`} className="block">
                    {getStatusBadge(purchase.status)}
                  </Link>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}
