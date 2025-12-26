"use client"

import { useState, useEffect } from "react"
import { createBrowserClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { ModuleHelpButton } from "@/components/ui/module-help-button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, Search, Eye, Pencil, Trash2 } from 'lucide-react'
import Link from "next/link"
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

interface Quote {
  id: string
  quote_number: string
  quote_date: string
  valid_until: string
  total_amount: number
  status: string
  customer: {
    contact_name: string
    company_name: string
  }
}

export default function QuotesPage() {
  const supabase = createBrowserClient()
  const [quotes, setQuotes] = useState<Quote[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [deleteQuoteId, setDeleteQuoteId] = useState<string | null>(null)

  useEffect(() => {
    loadQuotes()
  }, [])

  async function loadQuotes() {
    try {
      const { data, error } = await supabase
        .from("quotes")
        .select(`
          *,
          customer:customers(contact_name, company_name)
        `)
        .order("created_at", { ascending: false })

      if (error) throw error
      setQuotes(data || [])
    } catch (error) {
      console.error("Error loading quotes:", error)
      toast.error("Error al cargar las cotizaciones")
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete() {
    if (!deleteQuoteId) return

    try {
      const { error } = await supabase.from("quotes").delete().eq("id", deleteQuoteId)

      if (error) throw error

      toast.success("Cotización eliminada")
      loadQuotes()
    } catch (error) {
      console.error("Error deleting quote:", error)
      toast.error("Error al eliminar la cotización")
    } finally {
      setDeleteQuoteId(null)
    }
  }

  const filteredQuotes = quotes.filter((quote) => {
    const searchLower = searchTerm.toLowerCase()
    return (
      quote.quote_number.toLowerCase().includes(searchLower) ||
      quote.customer.contact_name?.toLowerCase().includes(searchLower) ||
      quote.customer.company_name?.toLowerCase().includes(searchLower)
    )
  })

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { label: string; variant: any }> = {
      pending: { label: "Pendiente", variant: "secondary" },
      approved: { label: "Aprobada", variant: "default" },
      rejected: { label: "Rechazada", variant: "destructive" },
      expired: { label: "Vencida", variant: "outline" },
      converted: { label: "Convertida", variant: "default" },
    }
    const config = statusConfig[status] || { label: status, variant: "secondary" }
    return <Badge variant={config.variant}>{config.label}</Badge>
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-muted-foreground">Cargando...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Cotizaciones</h1>
          <p className="text-muted-foreground">Gestiona tus cotizaciones y conviértelas en facturas</p>
        </div>
        <div className="flex gap-2">
          <ModuleHelpButton moduleKey="quotes" />
          <Button asChild>
            <Link href="/dashboard/quotes/new">
              <Plus className="h-4 w-4 mr-2" />
              Nueva Cotización
            </Link>
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar cotizaciones..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Número</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Fecha</TableHead>
              <TableHead>Válida Hasta</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredQuotes.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                  {searchTerm ? "No se encontraron cotizaciones" : "No hay cotizaciones registradas"}
                </TableCell>
              </TableRow>
            ) : (
              filteredQuotes.map((quote) => (
                <TableRow key={quote.id}>
                  <TableCell className="font-medium">{quote.quote_number}</TableCell>
                  <TableCell>{quote.customer.company_name || quote.customer.contact_name}</TableCell>
                  <TableCell>{new Date(quote.quote_date).toLocaleDateString("es-CO")}</TableCell>
                  <TableCell>{new Date(quote.valid_until).toLocaleDateString("es-CO")}</TableCell>
                  <TableCell>
                    $
                    {quote.total_amount.toLocaleString("es-CO", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </TableCell>
                  <TableCell>{getStatusBadge(quote.status)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="ghost" size="icon" asChild>
                        <Link href={`/dashboard/quotes/${quote.id}`}>
                          <Eye className="h-4 w-4" />
                        </Link>
                      </Button>
                      {quote.status === "pending" && (
                        <>
                          <Button variant="ghost" size="icon" asChild>
                            <Link href={`/dashboard/quotes/${quote.id}/edit`}>
                              <Pencil className="h-4 w-4" />
                            </Link>
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => setDeleteQuoteId(quote.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <AlertDialog open={!!deleteQuoteId} onOpenChange={() => setDeleteQuoteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. Se eliminará permanentemente la cotización.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Eliminar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
