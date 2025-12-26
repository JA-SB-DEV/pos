"use client"

import { useState, useEffect } from "react"
import { createBrowserClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { Plus, CreditCard, DollarSign, TrendingUp, TrendingDown, Upload, FileText, RefreshCw } from 'lucide-react'
import { useCurrencyFormat } from "@/hooks/use-currency-format"

interface BankAccount {
  id: string
  account_name: string
  account_code: string
  account_type: string
  balance: number
  status: string
  description: string
}

interface BankTransaction {
  id: string
  transaction_date: string
  description: string
  reference: string
  debit: number
  credit: number
  balance: number
  category: string
  is_reconciled: boolean
}

export default function BankAccountsPage() {
  const supabase = createBrowserClient()
  const { formatCOP } = useCurrencyFormat()
  const [loading, setLoading] = useState(true)
  const [accounts, setAccounts] = useState<BankAccount[]>([])
  const [transactions, setTransactions] = useState<BankTransaction[]>([])
  const [selectedAccount, setSelectedAccount] = useState<string>("")
  const [openNewAccount, setOpenNewAccount] = useState(false)
  const [formData, setFormData] = useState({
    account_name: "",
    account_code: "",
    account_type: "checking",
    balance: "0",
    description: ""
  })

  useEffect(() => {
    loadAccounts()
  }, [])

  useEffect(() => {
    if (selectedAccount) {
      loadTransactions(selectedAccount)
    }
  }, [selectedAccount])

  async function loadAccounts() {
    setLoading(true)
    const { data, error } = await supabase
      .from("accounts")
      .select("*")
      .in("account_type", ["bank", "cash"])
      .eq("status", "active")
      .order("account_name")

    if (!error && data) {
      setAccounts(data)
      if (data.length > 0 && !selectedAccount) {
        setSelectedAccount(data[0].id)
      }
    }
    setLoading(false)
  }

  async function loadTransactions(accountId: string) {
    const { data, error } = await supabase
      .from("bank_statement_transactions")
      .select("*")
      .eq("import_id", accountId)
      .order("transaction_date", { ascending: false })
      .limit(50)

    if (!error && data) {
      setTransactions(data)
    }
  }

  async function handleCreateAccount(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    try {
      const { error } = await supabase
        .from("accounts")
        .insert({
          account_name: formData.account_name,
          account_code: formData.account_code,
          account_type: formData.account_type === "checking" ? "bank" : "cash",
          balance: parseFloat(formData.balance),
          description: formData.description,
          status: "active"
        })

      if (error) throw error

      toast.success("Cuenta bancaria creada exitosamente")
      setOpenNewAccount(false)
      setFormData({
        account_name: "",
        account_code: "",
        account_type: "checking",
        balance: "0",
        description: ""
      })
      loadAccounts()
    } catch (error: any) {
      toast.error("Error al crear cuenta: " + error.message)
    } finally {
      setLoading(false)
    }
  }

  const totalBalance = accounts.reduce((sum, acc) => sum + (acc.balance || 0), 0)
  const cashAccounts = accounts.filter(a => a.account_type === "cash")
  const bankAccounts = accounts.filter(a => a.account_type === "bank")
  const totalCash = cashAccounts.reduce((sum, acc) => sum + (acc.balance || 0), 0)
  const totalBank = bankAccounts.reduce((sum, acc) => sum + (acc.balance || 0), 0)

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Cuentas Bancarias</h1>
          <p className="text-muted-foreground">Administra tus cuentas bancarias y de efectivo</p>
        </div>
        <Dialog open={openNewAccount} onOpenChange={setOpenNewAccount}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Nueva Cuenta
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Crear Cuenta Bancaria</DialogTitle>
              <DialogDescription>Agrega una nueva cuenta bancaria o de efectivo</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreateAccount} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="account_name">Nombre de la Cuenta *</Label>
                <Input
                  id="account_name"
                  value={formData.account_name}
                  onChange={(e) => setFormData({ ...formData, account_name: e.target.value })}
                  placeholder="Ej: Bancolombia Cuenta Corriente"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="account_code">Código de Cuenta *</Label>
                <Input
                  id="account_code"
                  value={formData.account_code}
                  onChange={(e) => setFormData({ ...formData, account_code: e.target.value })}
                  placeholder="Ej: 1110-01"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="account_type">Tipo de Cuenta *</Label>
                <Select value={formData.account_type} onValueChange={(value) => setFormData({ ...formData, account_type: value })}>
                  <SelectTrigger id="account_type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="checking">Cuenta Corriente</SelectItem>
                    <SelectItem value="savings">Cuenta de Ahorros</SelectItem>
                    <SelectItem value="cash">Efectivo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="balance">Saldo Inicial (COP)</Label>
                <Input
                  id="balance"
                  type="number"
                  step="0.01"
                  value={formData.balance}
                  onChange={(e) => setFormData({ ...formData, balance: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Descripción</Label>
                <Input
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Información adicional"
                />
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setOpenNewAccount(false)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? "Creando..." : "Crear Cuenta"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Saldo Total</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCOP(totalBalance)}</div>
            <p className="text-xs text-muted-foreground">
              {accounts.length} {accounts.length === 1 ? "cuenta" : "cuentas"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cuentas Bancarias</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCOP(totalBank)}</div>
            <p className="text-xs text-muted-foreground">
              {bankAccounts.length} {bankAccounts.length === 1 ? "cuenta" : "cuentas"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Efectivo</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCOP(totalCash)}</div>
            <p className="text-xs text-muted-foreground">
              {cashAccounts.length} {cashAccounts.length === 1 ? "cuenta" : "cuentas"}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Cuentas</CardTitle>
          <CardDescription>Lista de todas tus cuentas bancarias y de efectivo</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">Cargando...</div>
          ) : accounts.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No hay cuentas registradas
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Código</TableHead>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead className="text-right">Saldo</TableHead>
                  <TableHead>Estado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {accounts.map((account) => (
                  <TableRow key={account.id} className="cursor-pointer hover:bg-muted/50" onClick={() => setSelectedAccount(account.id)}>
                    <TableCell className="font-mono">{account.account_code}</TableCell>
                    <TableCell>{account.account_name}</TableCell>
                    <TableCell>
                      <Badge variant={account.account_type === "bank" ? "default" : "secondary"}>
                        {account.account_type === "bank" ? "Banco" : "Efectivo"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-semibold">
                      {formatCOP(account.balance || 0)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={account.status === "active" ? "default" : "destructive"}>
                        {account.status === "active" ? "Activa" : "Inactiva"}
                      </Badge>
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
