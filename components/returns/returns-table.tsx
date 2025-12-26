"use client"

import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Eye, Search, CheckCircle2, XCircle, FileText, MoreHorizontal } from "lucide-react"
import Link from "next/link"
import { useCurrency } from "@/lib/contexts/currency-context"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

interface CreditNote {
  id: string
  credit_note_number: string
  credit_note_date: string
  status: string
  reason: string
  total_amount: number
  refund_status: string | null
  customers: {
    company_name: string
    contact_name: string
  } | null
  sales_invoices: {
    invoice_number: string
  } | null
  credit_note_items: Array<{
    quantity: number
    total: number
  }>
}

export function ReturnsTable({ creditNotes }: { creditNotes: CreditNote[] }) {
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [selectedReturns, setSelectedReturns] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const { formatAmount } = useCurrency()
  const router = useRouter()
  const supabase = createClient()

  const filteredReturns = creditNotes.filter((cn) => {
    const searchLower = search.toLowerCase()
    const matchesSearch =
      cn.credit_note_number?.toLowerCase().includes(searchLower) ||
      cn.customers?.company_name?.toLowerCase().includes(searchLower) ||
      cn.customers?.contact_name?.toLowerCase().includes(searchLower) ||
      cn.sales_invoices?.invoice_number?.toLowerCase().includes(searchLower)

    const matchesStatus = statusFilter === "all" || cn.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-orange-500"
      case "approved":
        return "bg-blue-500"
      case "applied":
        return "bg-green-500"
      case "rejected":
        return "bg-red-500"
      default:
        return "bg-gray-500"
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "pending":
        return "Pendiente"
      case "approved":
        return "Aprobada"
      case "applied":
        return "Aplicada"
      case "rejected":
        return "Rechazada"
      default:
        return status
    }
  }

  const getReasonLabel = (reason: string) => {
    switch (reason) {
      case "defective":
        return "Producto defectuoso"
      case "wrong_item":
        return "Producto equivocado"
      case "damaged":
        return "Producto dañado"
      case "not_as_described":
        return "No coincide con descripción"
      case "customer_request":
        return "Solicitud del cliente"
      case "other":
        return "Otro"
      default:
        return reason
    }
  }

  const handleSelectAll = () => {
    if (selectedReturns.length === filteredReturns.length) {
      setSelectedReturns([])
    } else {
      setSelectedReturns(filteredReturns.map((r) => r.id))
    }
  }

  const handleSelectReturn = (id: string) => {
    if (selectedReturns.includes(id)) {
      setSelectedReturns(selectedReturns.filter((r) => r !== id))
    } else {
      setSelectedReturns([...selectedReturns, id])
    }
  }

  const handleApprove = async (returnIds: string[]) => {
    setLoading(true)
    try {
      const { error } = await supabase
        .from("credit_notes")
        .update({ status: "approved", updated_at: new Date().toISOString() })
        .in("id", returnIds)

      if (error) throw error

      toast.success(`${returnIds.length} devolución(es) aprobada(s) exitosamente`)
      setSelectedReturns([])
      router.refresh()
    } catch (error: any) {
      console.error("[v0] Error approving returns:", error)
      toast.error("Error al aprobar devoluciones")
    } finally {
      setLoading(false)
    }
  }

  const handleReject = async (returnIds: string[]) => {
    setLoading(true)
    try {
      const { error } = await supabase
        .from("credit_notes")
        .update({ status: "rejected", updated_at: new Date().toISOString() })
        .in("id", returnIds)

      if (error) throw error

      toast.success(`${returnIds.length} devolución(es) rechazada(s)`)
      setSelectedReturns([])
      router.refresh()
    } catch (error: any) {
      console.error("[v0] Error rejecting returns:", error)
      toast.error("Error al rechazar devoluciones")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por número, cliente o factura..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            <SelectItem value="pending">Pendiente</SelectItem>
            <SelectItem value="approved">Aprobada</SelectItem>
            <SelectItem value="applied">Aplicada</SelectItem>
            <SelectItem value="rejected">Rechazada</SelectItem>
          </SelectContent>
        </Select>
        {selectedReturns.length > 0 && (
          <div className="flex items-center gap-2 border-l pl-2">
            <span className="text-sm text-muted-foreground">{selectedReturns.length} seleccionados</span>
            <Button size="sm" variant="outline" onClick={() => handleApprove(selectedReturns)} disabled={loading}>
              <CheckCircle2 className="h-4 w-4 mr-1" />
              Aprobar
            </Button>
            <Button size="sm" variant="outline" onClick={() => handleReject(selectedReturns)} disabled={loading}>
              <XCircle className="h-4 w-4 mr-1" />
              Rechazar
            </Button>
          </div>
        )}
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[50px]">
                <input
                  type="checkbox"
                  checked={selectedReturns.length === filteredReturns.length && filteredReturns.length > 0}
                  onChange={handleSelectAll}
                  className="rounded"
                />
              </TableHead>
              <TableHead>Número</TableHead>
              <TableHead>Fecha</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Factura</TableHead>
              <TableHead>Motivo</TableHead>
              <TableHead>Items</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Reembolso</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredReturns.length === 0 ? (
              <TableRow>
                <TableCell colSpan={11} className="text-center text-muted-foreground">
                  No se encontraron devoluciones
                </TableCell>
              </TableRow>
            ) : (
              filteredReturns.map((creditNote) => (
                <TableRow key={creditNote.id}>
                  <TableCell>
                    <input
                      type="checkbox"
                      checked={selectedReturns.includes(creditNote.id)}
                      onChange={() => handleSelectReturn(creditNote.id)}
                      className="rounded"
                    />
                  </TableCell>
                  <TableCell className="font-medium">{creditNote.credit_note_number}</TableCell>
                  <TableCell>{new Date(creditNote.credit_note_date).toLocaleDateString("es-CO")}</TableCell>
                  <TableCell>
                    {creditNote.customers?.company_name || creditNote.customers?.contact_name || "N/A"}
                  </TableCell>
                  <TableCell>{creditNote.sales_invoices?.invoice_number || "N/A"}</TableCell>
                  <TableCell>
                    <span className="text-sm">{getReasonLabel(creditNote.reason)}</span>
                  </TableCell>
                  <TableCell>
                    {creditNote.credit_note_items?.reduce((sum, item) => sum + item.quantity, 0) || 0}
                  </TableCell>
                  <TableCell>{formatAmount(creditNote.total_amount)}</TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(creditNote.status)}>{getStatusLabel(creditNote.status)}</Badge>
                  </TableCell>
                  <TableCell>
                    {creditNote.refund_status ? (
                      <Badge variant={creditNote.refund_status === "completed" ? "default" : "secondary"}>
                        {creditNote.refund_status === "completed"
                          ? "Completado"
                          : creditNote.refund_status === "pending"
                            ? "Pendiente"
                            : "Rechazado"}
                      </Badge>
                    ) : (
                      <span className="text-muted-foreground text-sm">-</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" disabled={loading}>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <Link href={`/dashboard/returns/${creditNote.id}`}>
                          <DropdownMenuItem>
                            <Eye className="mr-2 h-4 w-4" />
                            Ver Detalle
                          </DropdownMenuItem>
                        </Link>
                        <DropdownMenuItem>
                          <FileText className="mr-2 h-4 w-4" />
                          Imprimir Nota
                        </DropdownMenuItem>
                        {creditNote.status === "pending" && (
                          <>
                            <DropdownMenuItem onClick={() => handleApprove([creditNote.id])}>
                              <CheckCircle2 className="mr-2 h-4 w-4" />
                              Aprobar
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleReject([creditNote.id])}>
                              <XCircle className="mr-2 h-4 w-4" />
                              Rechazar
                            </DropdownMenuItem>
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
