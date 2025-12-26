"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { formatDistanceToNow } from "date-fns"
import { es } from "date-fns/locale"

export function InventoryAdjustmentsTable({ adjustments }: { adjustments: any[] }) {
  const getAdjustmentTypeBadge = (type: string) => {
    const types = {
      increase: { label: "Aumento", variant: "default" as const },
      decrease: { label: "Disminución", variant: "destructive" as const },
      correction: { label: "Corrección", variant: "secondary" as const },
    }
    return types[type as keyof typeof types] || types.correction
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Producto</TableHead>
            <TableHead>Tipo</TableHead>
            <TableHead className="text-right">Cantidad</TableHead>
            <TableHead>Razón</TableHead>
            <TableHead>Ajustado por</TableHead>
            <TableHead>Fecha</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {adjustments.map((adj) => {
            const typeBadge = getAdjustmentTypeBadge(adj.adjustment_type)
            return (
              <TableRow key={adj.id}>
                <TableCell className="font-medium">
                  {adj.products?.name}
                  <div className="text-sm text-muted-foreground">{adj.products?.product_code}</div>
                </TableCell>
                <TableCell>
                  <Badge variant={typeBadge.variant}>{typeBadge.label}</Badge>
                </TableCell>
                <TableCell className="text-right font-mono">
                  {adj.quantity_change > 0 ? "+" : ""}
                  {adj.quantity_change}
                </TableCell>
                <TableCell>{adj.reason}</TableCell>
                <TableCell>{adj.profiles?.full_name}</TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {formatDistanceToNow(new Date(adj.created_at), { addSuffix: true, locale: es })}
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
