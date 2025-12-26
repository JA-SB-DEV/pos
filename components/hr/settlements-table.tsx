"use client"

import { useState } from "react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Eye, Download, Loader2 } from 'lucide-react'
import { useCurrencyFormat } from "@/hooks/use-currency-format"

interface SettlementsTableProps {
  settlements: any[]
  loading: boolean
  onRefresh: () => void
}

export function SettlementsTable({ settlements, loading }: SettlementsTableProps) {
  const { formatAmount } = useCurrencyFormat()

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (settlements.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        No hay liquidaciones registradas
      </div>
    )
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Empleado</TableHead>
          <TableHead>Cédula</TableHead>
          <TableHead>Fecha Liquidación</TableHead>
          <TableHead>Motivo</TableHead>
          <TableHead>Indemnización</TableHead>
          <TableHead className="text-right">Total Liquidación</TableHead>
          <TableHead>Acciones</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {settlements.map((settlement) => (
          <TableRow key={settlement.id}>
            <TableCell className="font-medium">
              {settlement.employee?.first_name} {settlement.employee?.last_name}
            </TableCell>
            <TableCell>{settlement.employee?.id_number}</TableCell>
            <TableCell>
              {new Date(settlement.settlement_date).toLocaleDateString("es-CO")}
            </TableCell>
            <TableCell>
              <Badge variant={settlement.termination_reason === "despido_sin_justa_causa" ? "destructive" : "default"}>
                {settlement.termination_reason === "renuncia" && "Renuncia"}
                {settlement.termination_reason === "despido_justa_causa" && "Despido Justa Causa"}
                {settlement.termination_reason === "despido_sin_justa_causa" && "Despido Sin Justa Causa"}
                {settlement.termination_reason === "mutuo_acuerdo" && "Mutuo Acuerdo"}
                {settlement.termination_reason === "terminacion_contrato" && "Fin de Contrato"}
              </Badge>
            </TableCell>
            <TableCell>
              {settlement.indemnity_amount > 0 ? formatAmount(settlement.indemnity_amount) : "N/A"}
            </TableCell>
            <TableCell className="text-right font-semibold">
              {formatAmount(settlement.total_settlement)}
            </TableCell>
            <TableCell>
              <div className="flex gap-2">
                <Button size="sm" variant="outline">
                  <Eye className="h-4 w-4 mr-1" />
                  Ver
                </Button>
                <Button size="sm" variant="outline">
                  <Download className="h-4 w-4 mr-1" />
                  PDF
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
