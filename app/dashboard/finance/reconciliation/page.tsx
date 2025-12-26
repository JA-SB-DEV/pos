"use client"

import { useState, useEffect } from "react"
import { createBrowserClient } from "@supabase/ssr"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { Plus, CheckCircle2, ArrowLeftRight } from "lucide-react"
import { format } from "date-fns"

type BankAccount = {
  id: string
  account_name: string
  bank_name: string
  account_number: string
  current_balance: number
}

type Reconciliation = {
  id: string
  reconciliation_number: string
  bank_account_id: string
  bank_account?: BankAccount
  start_date: string
  end_date: string
  book_balance: number
  statement_balance: number
  adjusted_balance: number
  difference: number
  status: string
  created_at: string
}

type ReconciliationItem = {
  id: string
  reconciliation_id: string
  transaction_date: string
  description: string
  reference: string
  debit: number
  credit: number
  transaction_type: string
  is_matched: boolean
  notes: string
}

export default function ReconciliationPage() {
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([])
  const [reconciliations, setReconciliations] = useState<Reconciliation[]>([])
  const [selectedReconciliation, setSelectedReconciliation] = useState<Reconciliation | null>(null)
  const [items, setItems] = useState<ReconciliationItem[]>([])
  const [loading, setLoading] = useState(true)
  const [isNewReconciliationOpen, setIsNewReconciliationOpen] = useState(false)
  const [isAddItemOpen, setIsAddItemOpen] = useState(false)
  const { toast } = useToast()

  const [newReconciliation, setNewReconciliation] = useState({
    bank_account_id: "",
    start_date: "",
    end_date: "",
    statement_balance: 0,
  })

  const [newItem, setNewItem] = useState({
    transaction_date: format(new Date(), "yyyy-MM-dd"),
    description: "",
    reference: "",
    debit: 0,
    credit: 0,
    transaction_type: "check",
    notes: "",
  })

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    if (selectedReconciliation) {
      loadItems(selectedReconciliation.id)
    }
  }, [selectedReconciliation])

  async function loadData() {
    setLoading(true)
    try {
      const [accountsRes, reconciliationsRes] = await Promise.all([
        supabase.from("bank_accounts").select("*").eq("is_active", true),
        supabase.from("bank_reconciliations").select("*").order("created_at", { ascending: false }),
      ])

      if (accountsRes.data) setBankAccounts(accountsRes.data)
      if (reconciliationsRes.data) setReconciliations(reconciliationsRes.data)
    } catch (error) {
      console.error("Error loading data:", error)
    } finally {
      setLoading(false)
    }
  }

  async function loadItems(reconciliationId: string) {
    const { data } = await supabase
      .from("bank_reconciliation_items")
      .select("*")
      .eq("reconciliation_id", reconciliationId)
      .order("transaction_date")

    if (data) setItems(data)
  }

  async function handleCreateReconciliation() {
    try {
      const account = bankAccounts.find((a) => a.id === newReconciliation.bank_account_id)
      if (!account) return

      const reconciliationNumber = `REC-${Date.now().toString().slice(-8)}`
      const bookBalance = account.current_balance || 0

      const { data, error } = await supabase
        .from("bank_reconciliations")
        .insert({
          reconciliation_number: reconciliationNumber,
          bank_account_id: newReconciliation.bank_account_id,
          start_date: newReconciliation.start_date,
          end_date: newReconciliation.end_date,
          book_balance: bookBalance,
          statement_balance: newReconciliation.statement_balance,
          adjusted_balance: bookBalance,
          difference: newReconciliation.statement_balance - bookBalance,
          status: "draft",
        })
        .select()
        .single()

      if (error) throw error

      toast({ title: "Conciliación creada", description: `Conciliación ${reconciliationNumber} creada` })
      setIsNewReconciliationOpen(false)
      setNewReconciliation({ bank_account_id: "", start_date: "", end_date: "", statement_balance: 0 })
      loadData()
      setSelectedReconciliation(data)
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" })
    }
  }

  async function handleAddItem() {
    if (!selectedReconciliation) return

    try {
      const { error } = await supabase.from("bank_reconciliation_items").insert({
        reconciliation_id: selectedReconciliation.id,
        ...newItem,
        is_matched: false,
      })

      if (error) throw error

      // Update adjusted balance
      const adjustment = (newItem.debit || 0) - (newItem.credit || 0)
      const newAdjustedBalance = selectedReconciliation.adjusted_balance + adjustment
      const newDifference = selectedReconciliation.statement_balance - newAdjustedBalance

      await supabase
        .from("bank_reconciliations")
        .update({ adjusted_balance: newAdjustedBalance, difference: newDifference })
        .eq("id", selectedReconciliation.id)

      toast({ title: "Partida agregada" })
      setIsAddItemOpen(false)
      setNewItem({
        transaction_date: format(new Date(), "yyyy-MM-dd"),
        description: "",
        reference: "",
        debit: 0,
        credit: 0,
        transaction_type: "check",
        notes: "",
      })
      loadItems(selectedReconciliation.id)
      loadData()
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" })
    }
  }

  async function handleToggleMatch(item: ReconciliationItem) {
    try {
      await supabase.from("bank_reconciliation_items").update({ is_matched: !item.is_matched }).eq("id", item.id)

      loadItems(selectedReconciliation!.id)
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" })
    }
  }

  async function handleCompleteReconciliation() {
    if (!selectedReconciliation) return

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      await supabase
        .from("bank_reconciliations")
        .update({
          status: "completed",
          reconciled_by: user?.id,
          reconciliation_date: new Date().toISOString(),
        })
        .eq("id", selectedReconciliation.id)

      toast({ title: "Conciliación completada" })
      loadData()
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" })
    }
  }

  // Calculate totals
  const unmatchedItems = items.filter((i) => !i.is_matched)
  const totalDebits = items.reduce((sum, i) => sum + (i.debit || 0), 0)
  const totalCredits = items.reduce((sum, i) => sum + (i.credit || 0), 0)

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Conciliación Bancaria</h1>
          <p className="text-muted-foreground">Concilia los movimientos bancarios con los registros contables</p>
        </div>
        <Dialog open={isNewReconciliationOpen} onOpenChange={setIsNewReconciliationOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Nueva Conciliación
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nueva Conciliación Bancaria</DialogTitle>
              <DialogDescription>Inicia una nueva conciliación para una cuenta bancaria</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Cuenta Bancaria</Label>
                <Select
                  value={newReconciliation.bank_account_id}
                  onValueChange={(v) => setNewReconciliation((prev) => ({ ...prev, bank_account_id: v }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar cuenta" />
                  </SelectTrigger>
                  <SelectContent>
                    {bankAccounts.map((account) => (
                      <SelectItem key={account.id} value={account.id}>
                        {account.bank_name} - {account.account_number}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Fecha Inicio</Label>
                  <Input
                    type="date"
                    value={newReconciliation.start_date}
                    onChange={(e) => setNewReconciliation((prev) => ({ ...prev, start_date: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Fecha Fin</Label>
                  <Input
                    type="date"
                    value={newReconciliation.end_date}
                    onChange={(e) => setNewReconciliation((prev) => ({ ...prev, end_date: e.target.value }))}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Saldo según Extracto Bancario</Label>
                <Input
                  type="number"
                  value={newReconciliation.statement_balance}
                  onChange={(e) =>
                    setNewReconciliation((prev) => ({
                      ...prev,
                      statement_balance: Number.parseFloat(e.target.value) || 0,
                    }))
                  }
                  placeholder="0.00"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsNewReconciliationOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={handleCreateReconciliation}>Crear Conciliación</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Reconciliations List */}
        <Card>
          <CardHeader>
            <CardTitle>Conciliaciones</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {loading ? (
              <p className="text-center py-4 text-muted-foreground">Cargando...</p>
            ) : reconciliations.length === 0 ? (
              <p className="text-center py-4 text-muted-foreground">No hay conciliaciones</p>
            ) : (
              reconciliations.map((rec) => {
                const account = bankAccounts.find((a) => a.id === rec.bank_account_id)
                return (
                  <div
                    key={rec.id}
                    onClick={() => setSelectedReconciliation(rec)}
                    className={`p-3 rounded-lg border cursor-pointer transition-all hover:shadow-md ${
                      selectedReconciliation?.id === rec.id ? "border-primary bg-primary/5" : ""
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-mono text-sm">{rec.reconciliation_number}</span>
                      <Badge variant={rec.status === "completed" ? "default" : "secondary"}>
                        {rec.status === "completed" ? "Completada" : "Borrador"}
                      </Badge>
                    </div>
                    <p className="text-sm font-medium">{account?.bank_name}</p>
                    <p className="text-xs text-muted-foreground">
                      {format(new Date(rec.start_date), "dd/MM/yyyy")} - {format(new Date(rec.end_date), "dd/MM/yyyy")}
                    </p>
                    <div className={`text-xs mt-1 ${Math.abs(rec.difference) < 1 ? "text-green-600" : "text-red-600"}`}>
                      Diferencia: ${rec.difference?.toLocaleString() || "0"}
                    </div>
                  </div>
                )
              })
            )}
          </CardContent>
        </Card>

        {/* Reconciliation Details */}
        <div className="lg:col-span-2 space-y-4">
          {selectedReconciliation ? (
            <>
              {/* Summary Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <p className="text-xs text-muted-foreground">Saldo en Libros</p>
                    <p className="text-lg font-bold">${selectedReconciliation.book_balance?.toLocaleString()}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <p className="text-xs text-muted-foreground">Saldo Extracto</p>
                    <p className="text-lg font-bold">${selectedReconciliation.statement_balance?.toLocaleString()}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <p className="text-xs text-muted-foreground">Saldo Ajustado</p>
                    <p className="text-lg font-bold">${selectedReconciliation.adjusted_balance?.toLocaleString()}</p>
                  </CardContent>
                </Card>
                <Card
                  className={
                    Math.abs(selectedReconciliation.difference) < 1
                      ? "bg-green-50 dark:bg-green-900/20"
                      : "bg-red-50 dark:bg-red-900/20"
                  }
                >
                  <CardContent className="p-4">
                    <p className="text-xs text-muted-foreground">Diferencia</p>
                    <p
                      className={`text-lg font-bold ${Math.abs(selectedReconciliation.difference) < 1 ? "text-green-600" : "text-red-600"}`}
                    >
                      ${selectedReconciliation.difference?.toLocaleString()}
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Items Table */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Partidas de Conciliación</CardTitle>
                    <div className="flex gap-2">
                      <Dialog open={isAddItemOpen} onOpenChange={setIsAddItemOpen}>
                        <DialogTrigger asChild>
                          <Button size="sm" variant="outline" disabled={selectedReconciliation.status === "completed"}>
                            <Plus className="h-4 w-4 mr-1" />
                            Agregar Partida
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Agregar Partida</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4 py-4">
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label>Fecha</Label>
                                <Input
                                  type="date"
                                  value={newItem.transaction_date}
                                  onChange={(e) =>
                                    setNewItem((prev) => ({ ...prev, transaction_date: e.target.value }))
                                  }
                                />
                              </div>
                              <div className="space-y-2">
                                <Label>Tipo</Label>
                                <Select
                                  value={newItem.transaction_type}
                                  onValueChange={(v) => setNewItem((prev) => ({ ...prev, transaction_type: v }))}
                                >
                                  <SelectTrigger>
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="check">Cheque en tránsito</SelectItem>
                                    <SelectItem value="deposit">Depósito en tránsito</SelectItem>
                                    <SelectItem value="bank_charge">Cargo bancario</SelectItem>
                                    <SelectItem value="interest">Interés</SelectItem>
                                    <SelectItem value="error">Error</SelectItem>
                                    <SelectItem value="other">Otro</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>
                            <div className="space-y-2">
                              <Label>Descripción</Label>
                              <Input
                                value={newItem.description}
                                onChange={(e) => setNewItem((prev) => ({ ...prev, description: e.target.value }))}
                                placeholder="Descripción de la partida"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label>Referencia</Label>
                              <Input
                                value={newItem.reference}
                                onChange={(e) => setNewItem((prev) => ({ ...prev, reference: e.target.value }))}
                                placeholder="Número de cheque, etc."
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label>Débito (+)</Label>
                                <Input
                                  type="number"
                                  value={newItem.debit || ""}
                                  onChange={(e) =>
                                    setNewItem((prev) => ({ ...prev, debit: Number.parseFloat(e.target.value) || 0 }))
                                  }
                                  placeholder="0.00"
                                />
                              </div>
                              <div className="space-y-2">
                                <Label>Crédito (-)</Label>
                                <Input
                                  type="number"
                                  value={newItem.credit || ""}
                                  onChange={(e) =>
                                    setNewItem((prev) => ({ ...prev, credit: Number.parseFloat(e.target.value) || 0 }))
                                  }
                                  placeholder="0.00"
                                />
                              </div>
                            </div>
                            <div className="space-y-2">
                              <Label>Notas</Label>
                              <Textarea
                                value={newItem.notes}
                                onChange={(e) => setNewItem((prev) => ({ ...prev, notes: e.target.value }))}
                                placeholder="Notas adicionales..."
                              />
                            </div>
                          </div>
                          <DialogFooter>
                            <Button variant="outline" onClick={() => setIsAddItemOpen(false)}>
                              Cancelar
                            </Button>
                            <Button onClick={handleAddItem}>Agregar</Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                      {selectedReconciliation.status !== "completed" &&
                        Math.abs(selectedReconciliation.difference) < 1 && (
                          <Button size="sm" onClick={handleCompleteReconciliation}>
                            <CheckCircle2 className="h-4 w-4 mr-1" />
                            Completar
                          </Button>
                        )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[40px]">
                          <Checkbox disabled />
                        </TableHead>
                        <TableHead>Fecha</TableHead>
                        <TableHead>Descripción</TableHead>
                        <TableHead>Referencia</TableHead>
                        <TableHead>Tipo</TableHead>
                        <TableHead className="text-right">Débito</TableHead>
                        <TableHead className="text-right">Crédito</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {items.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                            No hay partidas registradas
                          </TableCell>
                        </TableRow>
                      ) : (
                        items.map((item) => (
                          <TableRow key={item.id} className={item.is_matched ? "bg-green-50 dark:bg-green-900/10" : ""}>
                            <TableCell>
                              <Checkbox
                                checked={item.is_matched}
                                onCheckedChange={() => handleToggleMatch(item)}
                                disabled={selectedReconciliation.status === "completed"}
                              />
                            </TableCell>
                            <TableCell>{format(new Date(item.transaction_date), "dd/MM/yyyy")}</TableCell>
                            <TableCell>{item.description}</TableCell>
                            <TableCell className="font-mono text-sm">{item.reference || "-"}</TableCell>
                            <TableCell>
                              <Badge variant="outline">
                                {item.transaction_type === "check"
                                  ? "Cheque"
                                  : item.transaction_type === "deposit"
                                    ? "Depósito"
                                    : item.transaction_type === "bank_charge"
                                      ? "Cargo"
                                      : item.transaction_type === "interest"
                                        ? "Interés"
                                        : "Otro"}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right font-mono">
                              {item.debit > 0 ? `$${item.debit.toLocaleString()}` : "-"}
                            </TableCell>
                            <TableCell className="text-right font-mono">
                              {item.credit > 0 ? `$${item.credit.toLocaleString()}` : "-"}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                      <TableRow className="bg-muted/50 font-semibold">
                        <TableCell colSpan={5} className="text-right">
                          TOTALES
                        </TableCell>
                        <TableCell className="text-right font-mono">${totalDebits.toLocaleString()}</TableCell>
                        <TableCell className="text-right font-mono">${totalCredits.toLocaleString()}</TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </>
          ) : (
            <Card>
              <CardContent className="p-12 text-center text-muted-foreground">
                <ArrowLeftRight className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Selecciona una conciliación para ver los detalles</p>
                <p className="text-sm mt-2">o crea una nueva conciliación bancaria</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
