"use client"

import { useState, useEffect } from "react"
import { createBrowserClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Search, CreditCard, TrendingUp, TrendingDown, Clock, Eye } from 'lucide-react'
import Link from "next/link"
import { toast } from "sonner"
import { useCurrencyFormat } from "@/hooks/use-currency-format"
import { CreateCreditAgreementDialog } from "@/components/finance/create-credit-agreement-dialog"

interface CreditAgreement {
  id: string
  agreement_number: string
  customer_id: string
  customers: {
    company_name: string
    contact_name: string
    customer_code: string
  }
  total_amount: number
  interest_rate: number
  payment_frequency: string
  number_of_installments: number
  monthly_payment: number
  total_with_interest: number
  start_date: string
  end_date: string
  status: string
  created_at: string
  installments: Array<{
    installment_number: number
    due_date: string
    total_amount: number
    capital_amount: number
    interest_amount: number
    paid_amount: number
    remaining_amount: number
    status: string
  }>
}

export default function CreditsPage() {
  const supabase = createBrowserClient()
  const { formatCOP } = useCurrencyFormat()
  const [agreements, setAgreements] = useState<CreditAgreement[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    loadAgreements()
  }, [])

  async function loadAgreements() {
    try {
      const { data, error } = await supabase
        .from("credit_agreements")
        .select(`
          *,
          customers (
            company_name,
            contact_name,
            customer_code
          ),
          credit_installments (
            installment_number,
            due_date,
            total_amount,
            capital_amount,
            interest_amount,
            paid_amount,
            remaining_amount,
            status
          )
        `)
        .order("created_at", { ascending: false })

      if (error) throw error
      setAgreements(data || [])
    } catch (error: any) {
      console.error("[v0] Error loading credit agreements:", error)
      toast.error("Error al cargar acuerdos de crédito: " + error.message)
    } finally {
      setLoading(false)
    }
  }

  const filteredAgreements = agreements.filter((agreement) => {
    const query = searchQuery.toLowerCase()
    return (
      agreement.agreement_number.toLowerCase().includes(query) ||
      agreement.customers.company_name?.toLowerCase().includes(query) ||
      agreement.customers.contact_name?.toLowerCase().includes(query) ||
      agreement.customers.customer_code?.toLowerCase().includes(query)
    )
  })

  const activeAgreements = filteredAgreements.filter((a) => a.status === "active")
  const completedAgreements = filteredAgreements.filter((a) => a.status === "completed")
  const overdueAgreements = filteredAgreements.filter((a) => a.status === "overdue")

  const totalCreditAmount = activeAgreements.reduce((sum, a) => sum + a.total_amount, 0)
  const totalPendingBalance = activeAgreements.reduce((sum, agreement) => {
    const paidAmount = agreement.installments?.reduce((s, i) => s + (i.paid_amount || 0), 0) || 0
    return sum + (agreement.total_with_interest - paidAmount)
  }, 0)
  const totalInterest = activeAgreements.reduce(
    (sum, a) => sum + (a.total_with_interest - a.total_amount),
    0
  )

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="bg-blue-500">Activo</Badge>
      case "completed":
        return <Badge className="bg-green-500">Completado</Badge>
      case "overdue":
        return <Badge variant="destructive">En Mora</Badge>
      case "cancelled":
        return <Badge variant="outline">Cancelado</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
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
      <div>
        <h1 className="text-3xl font-bold">Gestión de Créditos</h1>
        <p className="text-muted-foreground">Administra los créditos y cuotas de tus clientes</p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Créditos Activos</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeAgreements.length}</div>
            <p className="text-xs text-muted-foreground">acuerdos en curso</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monto Total Otorgado</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCOP(totalCreditAmount)}</div>
            <p className="text-xs text-muted-foreground">capital prestado</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Saldo Pendiente</CardTitle>
            <TrendingDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCOP(totalPendingBalance)}</div>
            <p className="text-xs text-muted-foreground">por cobrar</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Intereses Generados</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCOP(totalInterest)}</div>
            <p className="text-xs text-muted-foreground">ganancias</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Acuerdos de Crédito</CardTitle>
              <CardDescription>Lista completa de acuerdos de crédito con clientes</CardDescription>
            </div>
            <div className="flex items-center gap-4">
              <CreateCreditAgreementDialog />
              <div className="w-80">
                <Label htmlFor="search" className="sr-only">
                  Buscar
                </Label>
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="search"
                    placeholder="Buscar por cliente o número..."
                    className="pl-8"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="active">
            <TabsList>
              <TabsTrigger value="active">
                Activos ({activeAgreements.length})
              </TabsTrigger>
              <TabsTrigger value="overdue">
                En Mora ({overdueAgreements.length})
              </TabsTrigger>
              <TabsTrigger value="completed">
                Completados ({completedAgreements.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="active">
              <Table>
                <TableCaption>Lista de acuerdos de crédito activos</TableCaption>
                <TableHeader>
                  <TableRow>
                    <TableHead>Número</TableHead>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Monto</TableHead>
                    <TableHead>Interés</TableHead>
                    <TableHead>Cuotas</TableHead>
                    <TableHead>Pagadas/Total</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {activeAgreements.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center text-muted-foreground">
                        No hay acuerdos activos
                      </TableCell>
                    </TableRow>
                  ) : (
                    activeAgreements.map((agreement) => {
                      const paidInstallments =
                        agreement.installments?.filter((i) => i.status === "paid").length || 0
                      return (
                        <TableRow key={agreement.id}>
                          <TableCell className="font-medium">{agreement.agreement_number}</TableCell>
                          <TableCell>
                            {agreement.customers.company_name || agreement.customers.contact_name}
                          </TableCell>
                          <TableCell>{formatCOP(agreement.total_amount)}</TableCell>
                          <TableCell>{agreement.interest_rate}%</TableCell>
                          <TableCell>{formatCOP(agreement.monthly_payment)}</TableCell>
                          <TableCell>
                            {paidInstallments}/{agreement.number_of_installments}
                          </TableCell>
                          <TableCell>{getStatusBadge(agreement.status)}</TableCell>
                          <TableCell>
                            <Button variant="ghost" size="sm" asChild>
                              <Link href={`/dashboard/customers/credit/agreement/${agreement.id}`}>
                                <Eye className="h-4 w-4" />
                              </Link>
                            </Button>
                          </TableCell>
                        </TableRow>
                      )
                    })
                  )}
                </TableBody>
              </Table>
            </TabsContent>

            <TabsContent value="overdue">
              <Table>
                <TableCaption>Lista de acuerdos con pagos en mora</TableCaption>
                <TableHeader>
                  <TableRow>
                    <TableHead>Número</TableHead>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Monto</TableHead>
                    <TableHead>Interés</TableHead>
                    <TableHead>Cuotas</TableHead>
                    <TableHead>Pagadas/Total</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {overdueAgreements.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center text-muted-foreground">
                        No hay acuerdos en mora
                      </TableCell>
                    </TableRow>
                  ) : (
                    overdueAgreements.map((agreement) => {
                      const paidInstallments =
                        agreement.installments?.filter((i) => i.status === "paid").length || 0
                      return (
                        <TableRow key={agreement.id}>
                          <TableCell className="font-medium">{agreement.agreement_number}</TableCell>
                          <TableCell>
                            {agreement.customers.company_name || agreement.customers.contact_name}
                          </TableCell>
                          <TableCell>{formatCOP(agreement.total_amount)}</TableCell>
                          <TableCell>{agreement.interest_rate}%</TableCell>
                          <TableCell>{formatCOP(agreement.monthly_payment)}</TableCell>
                          <TableCell>
                            {paidInstallments}/{agreement.number_of_installments}
                          </TableCell>
                          <TableCell>{getStatusBadge(agreement.status)}</TableCell>
                          <TableCell>
                            <Button variant="ghost" size="sm" asChild>
                              <Link href={`/dashboard/customers/credit/agreement/${agreement.id}`}>
                                <Eye className="h-4 w-4" />
                              </Link>
                            </Button>
                          </TableCell>
                        </TableRow>
                      )
                    })
                  )}
                </TableBody>
              </Table>
            </TabsContent>

            <TabsContent value="completed">
              <Table>
                <TableCaption>Lista de acuerdos completados</TableCaption>
                <TableHeader>
                  <TableRow>
                    <TableHead>Número</TableHead>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Monto</TableHead>
                    <TableHead>Interés</TableHead>
                    <TableHead>Cuotas</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {completedAgreements.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center text-muted-foreground">
                        No hay acuerdos completados
                      </TableCell>
                    </TableRow>
                  ) : (
                    completedAgreements.map((agreement) => (
                      <TableRow key={agreement.id}>
                        <TableCell className="font-medium">{agreement.agreement_number}</TableCell>
                        <TableCell>
                          {agreement.customers.company_name || agreement.customers.contact_name}
                        </TableCell>
                        <TableCell>{formatCOP(agreement.total_amount)}</TableCell>
                        <TableCell>{agreement.interest_rate}%</TableCell>
                        <TableCell>{formatCOP(agreement.monthly_payment)}</TableCell>
                        <TableCell>{getStatusBadge(agreement.status)}</TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm" asChild>
                            <Link href={`/dashboard/customers/credit/agreement/${agreement.id}`}>
                              <Eye className="h-4 w-4" />
                            </Link>
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
