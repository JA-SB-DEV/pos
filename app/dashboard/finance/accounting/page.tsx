"use client"

import { useState, useEffect } from "react"
import { createBrowserClient } from "@supabase/ssr"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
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
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import {
  Plus,
  BookOpen,
  FileText,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Search,
  Download,
  Trash2,
  Eye,
} from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"

type Account = {
  id: string
  account_code: string
  account_name: string
  account_type: string
  balance: number
  description: string
  status: string
}

type JournalEntry = {
  id: string
  entry_number: string
  entry_date: string
  description: string
  reference: string
  total_debit: number
  total_credit: number
  status: string
  created_at: string
  lines?: JournalEntryLine[]
}

type JournalEntryLine = {
  id: string
  account_id: string
  account?: Account
  description: string
  debit: number
  credit: number
}

const accountTypes = [
  { value: "asset", label: "Activo", color: "bg-blue-500" },
  { value: "liability", label: "Pasivo", color: "bg-red-500" },
  { value: "equity", label: "Patrimonio", color: "bg-purple-500" },
  { value: "income", label: "Ingreso", color: "bg-green-500" },
  { value: "expense", label: "Gasto", color: "bg-orange-500" },
]

export default function AccountingPage() {
  const [accounts, setAccounts] = useState<Account[]>([])
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("journal")
  const [isNewEntryOpen, setIsNewEntryOpen] = useState(false)
  const [isNewAccountOpen, setIsNewAccountOpen] = useState(false)
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const { toast } = useToast()

  // New entry form state
  const [newEntry, setNewEntry] = useState({
    entry_date: format(new Date(), "yyyy-MM-dd"),
    description: "",
    reference: "",
    lines: [
      { account_id: "", description: "", debit: 0, credit: 0 },
      { account_id: "", description: "", debit: 0, credit: 0 },
    ],
  })

  // New account form state
  const [newAccount, setNewAccount] = useState({
    account_code: "",
    account_name: "",
    account_type: "asset",
    description: "",
  })

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    setLoading(true)
    try {
      const [accountsRes, entriesRes] = await Promise.all([
        supabase.from("accounts").select("*").order("account_code"),
        supabase.from("journal_entries").select("*").order("entry_date", { ascending: false }).limit(100),
      ])

      if (accountsRes.data) setAccounts(accountsRes.data)
      if (entriesRes.data) setJournalEntries(entriesRes.data)
    } catch (error) {
      console.error("Error loading data:", error)
    } finally {
      setLoading(false)
    }
  }

  async function loadEntryDetails(entry: JournalEntry) {
    const { data: lines } = await supabase
      .from("journal_entry_lines")
      .select("*, account:accounts(*)")
      .eq("entry_id", entry.id)

    setSelectedEntry({ ...entry, lines: lines || [] })
  }

  async function handleCreateEntry() {
    const totalDebit = newEntry.lines.reduce((sum, l) => sum + (l.debit || 0), 0)
    const totalCredit = newEntry.lines.reduce((sum, l) => sum + (l.credit || 0), 0)

    if (totalDebit !== totalCredit) {
      toast({ title: "Error", description: "El debe y el haber deben ser iguales", variant: "destructive" })
      return
    }

    if (totalDebit === 0) {
      toast({ title: "Error", description: "El asiento debe tener al menos un movimiento", variant: "destructive" })
      return
    }

    try {
      // Generate entry number
      const entryNumber = `AST-${Date.now().toString().slice(-8)}`

      const { data: entry, error: entryError } = await supabase
        .from("journal_entries")
        .insert({
          entry_number: entryNumber,
          entry_date: newEntry.entry_date,
          description: newEntry.description,
          reference: newEntry.reference,
          total_debit: totalDebit,
          total_credit: totalCredit,
          status: "posted",
        })
        .select()
        .single()

      if (entryError) throw entryError

      // Insert lines
      const lines = newEntry.lines.filter((l) => l.account_id && (l.debit > 0 || l.credit > 0))
      const { error: linesError } = await supabase.from("journal_entry_lines").insert(
        lines.map((l) => ({
          entry_id: entry.id,
          account_id: l.account_id,
          description: l.description,
          debit: l.debit || 0,
          credit: l.credit || 0,
        })),
      )

      if (linesError) throw linesError

      // Update account balances
      for (const line of lines) {
        const account = accounts.find((a) => a.id === line.account_id)
        if (account) {
          const balanceChange = (line.debit || 0) - (line.credit || 0)
          await supabase
            .from("accounts")
            .update({ balance: (account.balance || 0) + balanceChange })
            .eq("id", account.id)
        }
      }

      toast({ title: "Asiento creado", description: `Asiento ${entryNumber} registrado exitosamente` })
      setIsNewEntryOpen(false)
      setNewEntry({
        entry_date: format(new Date(), "yyyy-MM-dd"),
        description: "",
        reference: "",
        lines: [
          { account_id: "", description: "", debit: 0, credit: 0 },
          { account_id: "", description: "", debit: 0, credit: 0 },
        ],
      })
      loadData()
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" })
    }
  }

  async function handleCreateAccount() {
    try {
      const { error } = await supabase.from("accounts").insert({
        ...newAccount,
        balance: 0,
        status: "active",
      })

      if (error) throw error

      toast({ title: "Cuenta creada", description: `Cuenta ${newAccount.account_code} creada exitosamente` })
      setIsNewAccountOpen(false)
      setNewAccount({ account_code: "", account_name: "", account_type: "asset", description: "" })
      loadData()
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" })
    }
  }

  function addEntryLine() {
    setNewEntry((prev) => ({
      ...prev,
      lines: [...prev.lines, { account_id: "", description: "", debit: 0, credit: 0 }],
    }))
  }

  function removeEntryLine(index: number) {
    if (newEntry.lines.length <= 2) return
    setNewEntry((prev) => ({
      ...prev,
      lines: prev.lines.filter((_, i) => i !== index),
    }))
  }

  function updateEntryLine(index: number, field: string, value: any) {
    setNewEntry((prev) => ({
      ...prev,
      lines: prev.lines.map((line, i) => (i === index ? { ...line, [field]: value } : line)),
    }))
  }

  // Calculate totals for balance sheet
  const balanceSheet = {
    assets: accounts.filter((a) => a.account_type === "asset").reduce((sum, a) => sum + (a.balance || 0), 0),
    liabilities: accounts.filter((a) => a.account_type === "liability").reduce((sum, a) => sum + (a.balance || 0), 0),
    equity: accounts.filter((a) => a.account_type === "equity").reduce((sum, a) => sum + (a.balance || 0), 0),
    income: accounts.filter((a) => a.account_type === "income").reduce((sum, a) => sum + (a.balance || 0), 0),
    expenses: accounts.filter((a) => a.account_type === "expense").reduce((sum, a) => sum + (a.balance || 0), 0),
  }

  const netIncome = balanceSheet.income - balanceSheet.expenses

  const filteredEntries = journalEntries.filter(
    (e) =>
      e.entry_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.description.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const filteredAccounts = accounts.filter(
    (a) =>
      a.account_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.account_name.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Contabilidad</h1>
          <p className="text-muted-foreground">
            Gestión contable completa: libro diario, mayor, balance y estados financieros
          </p>
        </div>
        <div className="flex gap-2">
          <Dialog open={isNewAccountOpen} onOpenChange={setIsNewAccountOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Plus className="h-4 w-4 mr-2" />
                Nueva Cuenta
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Crear Nueva Cuenta</DialogTitle>
                <DialogDescription>Añade una nueva cuenta al plan contable</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Código</Label>
                    <Input
                      value={newAccount.account_code}
                      onChange={(e) => setNewAccount((prev) => ({ ...prev, account_code: e.target.value }))}
                      placeholder="1105"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Tipo</Label>
                    <Select
                      value={newAccount.account_type}
                      onValueChange={(v) => setNewAccount((prev) => ({ ...prev, account_type: v }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {accountTypes.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Nombre de la Cuenta</Label>
                  <Input
                    value={newAccount.account_name}
                    onChange={(e) => setNewAccount((prev) => ({ ...prev, account_name: e.target.value }))}
                    placeholder="Caja General"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Descripción</Label>
                  <Textarea
                    value={newAccount.description}
                    onChange={(e) => setNewAccount((prev) => ({ ...prev, description: e.target.value }))}
                    placeholder="Descripción de la cuenta..."
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsNewAccountOpen(false)}>
                  Cancelar
                </Button>
                <Button onClick={handleCreateAccount}>Crear Cuenta</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Dialog open={isNewEntryOpen} onOpenChange={setIsNewEntryOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Nuevo Asiento
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Crear Asiento Contable</DialogTitle>
                <DialogDescription>Registra un nuevo asiento en el libro diario</DialogDescription>
              </DialogHeader>
              <div className="space-y-6 py-4">
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Fecha</Label>
                    <Input
                      type="date"
                      value={newEntry.entry_date}
                      onChange={(e) => setNewEntry((prev) => ({ ...prev, entry_date: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Referencia</Label>
                    <Input
                      value={newEntry.reference}
                      onChange={(e) => setNewEntry((prev) => ({ ...prev, reference: e.target.value }))}
                      placeholder="FAC-001"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Descripción</Label>
                    <Input
                      value={newEntry.description}
                      onChange={(e) => setNewEntry((prev) => ({ ...prev, description: e.target.value }))}
                      placeholder="Descripción del asiento"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label className="text-base font-semibold">Líneas del Asiento</Label>
                    <Button type="button" variant="outline" size="sm" onClick={addEntryLine}>
                      <Plus className="h-4 w-4 mr-1" />
                      Agregar Línea
                    </Button>
                  </div>

                  <div className="border rounded-lg overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-muted/50">
                          <TableHead className="w-[250px]">Cuenta</TableHead>
                          <TableHead>Descripción</TableHead>
                          <TableHead className="w-[150px] text-right">Debe</TableHead>
                          <TableHead className="w-[150px] text-right">Haber</TableHead>
                          <TableHead className="w-[50px]"></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {newEntry.lines.map((line, index) => (
                          <TableRow key={index}>
                            <TableCell>
                              <Select
                                value={line.account_id}
                                onValueChange={(v) => updateEntryLine(index, "account_id", v)}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Seleccionar cuenta" />
                                </SelectTrigger>
                                <SelectContent>
                                  {accounts.map((account) => (
                                    <SelectItem key={account.id} value={account.id}>
                                      {account.account_code} - {account.account_name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </TableCell>
                            <TableCell>
                              <Input
                                value={line.description}
                                onChange={(e) => updateEntryLine(index, "description", e.target.value)}
                                placeholder="Detalle"
                              />
                            </TableCell>
                            <TableCell>
                              <Input
                                type="number"
                                value={line.debit || ""}
                                onChange={(e) =>
                                  updateEntryLine(index, "debit", Number.parseFloat(e.target.value) || 0)
                                }
                                className="text-right"
                                placeholder="0.00"
                              />
                            </TableCell>
                            <TableCell>
                              <Input
                                type="number"
                                value={line.credit || ""}
                                onChange={(e) =>
                                  updateEntryLine(index, "credit", Number.parseFloat(e.target.value) || 0)
                                }
                                className="text-right"
                                placeholder="0.00"
                              />
                            </TableCell>
                            <TableCell>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => removeEntryLine(index)}
                                disabled={newEntry.lines.length <= 2}
                              >
                                <Trash2 className="h-4 w-4 text-muted-foreground" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                        <TableRow className="bg-muted/30 font-semibold">
                          <TableCell colSpan={2} className="text-right">
                            TOTALES
                          </TableCell>
                          <TableCell className="text-right">
                            ${newEntry.lines.reduce((sum, l) => sum + (l.debit || 0), 0).toLocaleString()}
                          </TableCell>
                          <TableCell className="text-right">
                            ${newEntry.lines.reduce((sum, l) => sum + (l.credit || 0), 0).toLocaleString()}
                          </TableCell>
                          <TableCell />
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>

                  {newEntry.lines.reduce((sum, l) => sum + (l.debit || 0), 0) !==
                    newEntry.lines.reduce((sum, l) => sum + (l.credit || 0), 0) && (
                    <p className="text-sm text-destructive">
                      El debe y el haber no están balanceados. Diferencia: $
                      {Math.abs(
                        newEntry.lines.reduce((sum, l) => sum + (l.debit || 0), 0) -
                          newEntry.lines.reduce((sum, l) => sum + (l.credit || 0), 0),
                      ).toLocaleString()}
                    </p>
                  )}
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsNewEntryOpen(false)}>
                  Cancelar
                </Button>
                <Button onClick={handleCreateEntry}>Guardar Asiento</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                <TrendingUp className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total Activos</p>
                <p className="text-lg font-bold">${balanceSheet.assets.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-red-100 dark:bg-red-900/30">
                <TrendingDown className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total Pasivos</p>
                <p className="text-lg font-bold">${balanceSheet.liabilities.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/30">
                <DollarSign className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Patrimonio</p>
                <p className="text-lg font-bold">${balanceSheet.equity.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30">
                <TrendingUp className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Ingresos</p>
                <p className="text-lg font-bold">${balanceSheet.income.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div
                className={`p-2 rounded-lg ${netIncome >= 0 ? "bg-emerald-100 dark:bg-emerald-900/30" : "bg-red-100 dark:bg-red-900/30"}`}
              >
                <DollarSign className={`h-5 w-5 ${netIncome >= 0 ? "text-emerald-600" : "text-red-600"}`} />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Utilidad Neta</p>
                <p className={`text-lg font-bold ${netIncome >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                  ${netIncome.toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <TabsList>
            <TabsTrigger value="journal" className="gap-2">
              <BookOpen className="h-4 w-4" />
              Libro Diario
            </TabsTrigger>
            <TabsTrigger value="ledger" className="gap-2">
              <FileText className="h-4 w-4" />
              Libro Mayor
            </TabsTrigger>
            <TabsTrigger value="balance" className="gap-2">
              <TrendingUp className="h-4 w-4" />
              Balance General
            </TabsTrigger>
            <TabsTrigger value="income" className="gap-2">
              <DollarSign className="h-4 w-4" />
              Estado de Resultados
            </TabsTrigger>
          </TabsList>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        {/* Libro Diario */}
        <TabsContent value="journal" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Libro Diario</CardTitle>
              <CardDescription>Registro cronológico de todas las transacciones contables</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Número</TableHead>
                    <TableHead>Fecha</TableHead>
                    <TableHead>Descripción</TableHead>
                    <TableHead>Referencia</TableHead>
                    <TableHead className="text-right">Debe</TableHead>
                    <TableHead className="text-right">Haber</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead className="w-[80px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                        Cargando asientos...
                      </TableCell>
                    </TableRow>
                  ) : filteredEntries.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                        No hay asientos registrados
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredEntries.map((entry) => (
                      <TableRow key={entry.id}>
                        <TableCell className="font-mono text-sm">{entry.entry_number}</TableCell>
                        <TableCell>{format(new Date(entry.entry_date), "dd/MM/yyyy")}</TableCell>
                        <TableCell className="max-w-[200px] truncate">{entry.description}</TableCell>
                        <TableCell>{entry.reference || "-"}</TableCell>
                        <TableCell className="text-right font-mono">
                          ${entry.total_debit?.toLocaleString() || "0"}
                        </TableCell>
                        <TableCell className="text-right font-mono">
                          ${entry.total_credit?.toLocaleString() || "0"}
                        </TableCell>
                        <TableCell>
                          <Badge variant={entry.status === "posted" ? "default" : "secondary"}>
                            {entry.status === "posted" ? "Registrado" : "Borrador"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="icon" onClick={() => loadEntryDetails(entry)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Libro Mayor */}
        <TabsContent value="ledger" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Libro Mayor</CardTitle>
              <CardDescription>Plan de cuentas con saldos actualizados</CardDescription>
            </CardHeader>
            <CardContent>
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
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                        Cargando cuentas...
                      </TableCell>
                    </TableRow>
                  ) : filteredAccounts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                        No hay cuentas registradas
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredAccounts.map((account) => {
                      const typeInfo = accountTypes.find((t) => t.value === account.account_type)
                      return (
                        <TableRow key={account.id}>
                          <TableCell className="font-mono">{account.account_code}</TableCell>
                          <TableCell className="font-medium">{account.account_name}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className={typeInfo?.color + " text-white"}>
                              {typeInfo?.label || account.account_type}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right font-mono">
                            ${(account.balance || 0).toLocaleString()}
                          </TableCell>
                          <TableCell>
                            <Badge variant={account.status === "active" ? "default" : "secondary"}>
                              {account.status === "active" ? "Activa" : "Inactiva"}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      )
                    })
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Balance General */}
        <TabsContent value="balance" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Activos */}
            <Card>
              <CardHeader className="bg-blue-50 dark:bg-blue-900/20">
                <CardTitle className="text-blue-700 dark:text-blue-300">ACTIVOS</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableBody>
                    {accounts
                      .filter((a) => a.account_type === "asset")
                      .map((account) => (
                        <TableRow key={account.id}>
                          <TableCell className="font-mono text-sm">{account.account_code}</TableCell>
                          <TableCell>{account.account_name}</TableCell>
                          <TableCell className="text-right font-mono">
                            ${(account.balance || 0).toLocaleString()}
                          </TableCell>
                        </TableRow>
                      ))}
                    <TableRow className="bg-blue-50 dark:bg-blue-900/20 font-bold">
                      <TableCell colSpan={2}>TOTAL ACTIVOS</TableCell>
                      <TableCell className="text-right font-mono">${balanceSheet.assets.toLocaleString()}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Pasivos y Patrimonio */}
            <Card>
              <CardHeader className="bg-red-50 dark:bg-red-900/20">
                <CardTitle className="text-red-700 dark:text-red-300">PASIVOS Y PATRIMONIO</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableBody>
                    <TableRow className="bg-muted/30">
                      <TableCell colSpan={3} className="font-semibold">
                        Pasivos
                      </TableCell>
                    </TableRow>
                    {accounts
                      .filter((a) => a.account_type === "liability")
                      .map((account) => (
                        <TableRow key={account.id}>
                          <TableCell className="font-mono text-sm">{account.account_code}</TableCell>
                          <TableCell>{account.account_name}</TableCell>
                          <TableCell className="text-right font-mono">
                            ${(account.balance || 0).toLocaleString()}
                          </TableCell>
                        </TableRow>
                      ))}
                    <TableRow className="bg-red-50 dark:bg-red-900/20 font-semibold">
                      <TableCell colSpan={2}>Total Pasivos</TableCell>
                      <TableCell className="text-right font-mono">
                        ${balanceSheet.liabilities.toLocaleString()}
                      </TableCell>
                    </TableRow>
                    <TableRow className="bg-muted/30">
                      <TableCell colSpan={3} className="font-semibold">
                        Patrimonio
                      </TableCell>
                    </TableRow>
                    {accounts
                      .filter((a) => a.account_type === "equity")
                      .map((account) => (
                        <TableRow key={account.id}>
                          <TableCell className="font-mono text-sm">{account.account_code}</TableCell>
                          <TableCell>{account.account_name}</TableCell>
                          <TableCell className="text-right font-mono">
                            ${(account.balance || 0).toLocaleString()}
                          </TableCell>
                        </TableRow>
                      ))}
                    <TableRow>
                      <TableCell className="font-mono text-sm">-</TableCell>
                      <TableCell>Utilidad del Ejercicio</TableCell>
                      <TableCell className="text-right font-mono">${netIncome.toLocaleString()}</TableCell>
                    </TableRow>
                    <TableRow className="bg-purple-50 dark:bg-purple-900/20 font-semibold">
                      <TableCell colSpan={2}>Total Patrimonio</TableCell>
                      <TableCell className="text-right font-mono">
                        ${(balanceSheet.equity + netIncome).toLocaleString()}
                      </TableCell>
                    </TableRow>
                    <TableRow className="bg-muted font-bold text-lg">
                      <TableCell colSpan={2}>TOTAL PASIVO + PATRIMONIO</TableCell>
                      <TableCell className="text-right font-mono">
                        ${(balanceSheet.liabilities + balanceSheet.equity + netIncome).toLocaleString()}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Estado de Resultados */}
        <TabsContent value="income" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Estado de Resultados</CardTitle>
                  <CardDescription>Resumen de ingresos y gastos del período</CardDescription>
                </div>
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Exportar PDF
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="max-w-2xl mx-auto">
                <Table>
                  <TableBody>
                    <TableRow className="bg-green-50 dark:bg-green-900/20">
                      <TableCell colSpan={2} className="font-bold text-green-700 dark:text-green-300">
                        INGRESOS
                      </TableCell>
                    </TableRow>
                    {accounts
                      .filter((a) => a.account_type === "income")
                      .map((account) => (
                        <TableRow key={account.id}>
                          <TableCell className="pl-8">{account.account_name}</TableCell>
                          <TableCell className="text-right font-mono">
                            ${(account.balance || 0).toLocaleString()}
                          </TableCell>
                        </TableRow>
                      ))}
                    <TableRow className="font-semibold border-t">
                      <TableCell>Total Ingresos</TableCell>
                      <TableCell className="text-right font-mono text-green-600">
                        ${balanceSheet.income.toLocaleString()}
                      </TableCell>
                    </TableRow>

                    <TableRow className="bg-orange-50 dark:bg-orange-900/20">
                      <TableCell colSpan={2} className="font-bold text-orange-700 dark:text-orange-300">
                        GASTOS
                      </TableCell>
                    </TableRow>
                    {accounts
                      .filter((a) => a.account_type === "expense")
                      .map((account) => (
                        <TableRow key={account.id}>
                          <TableCell className="pl-8">{account.account_name}</TableCell>
                          <TableCell className="text-right font-mono">
                            ${(account.balance || 0).toLocaleString()}
                          </TableCell>
                        </TableRow>
                      ))}
                    <TableRow className="font-semibold border-t">
                      <TableCell>Total Gastos</TableCell>
                      <TableCell className="text-right font-mono text-orange-600">
                        ${balanceSheet.expenses.toLocaleString()}
                      </TableCell>
                    </TableRow>

                    <TableRow
                      className={`font-bold text-lg ${netIncome >= 0 ? "bg-emerald-100 dark:bg-emerald-900/30" : "bg-red-100 dark:bg-red-900/30"}`}
                    >
                      <TableCell>{netIncome >= 0 ? "UTILIDAD NETA" : "PÉRDIDA NETA"}</TableCell>
                      <TableCell
                        className={`text-right font-mono ${netIncome >= 0 ? "text-emerald-600" : "text-red-600"}`}
                      >
                        ${Math.abs(netIncome).toLocaleString()}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Entry Details Dialog */}
      <Dialog open={!!selectedEntry} onOpenChange={() => setSelectedEntry(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Detalle del Asiento {selectedEntry?.entry_number}</DialogTitle>
            <DialogDescription>
              {selectedEntry && format(new Date(selectedEntry.entry_date), "dd 'de' MMMM 'de' yyyy", { locale: es })}
            </DialogDescription>
          </DialogHeader>
          {selectedEntry && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Descripción:</span>
                  <p className="font-medium">{selectedEntry.description}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Referencia:</span>
                  <p className="font-medium">{selectedEntry.reference || "-"}</p>
                </div>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Cuenta</TableHead>
                    <TableHead>Descripción</TableHead>
                    <TableHead className="text-right">Debe</TableHead>
                    <TableHead className="text-right">Haber</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {selectedEntry.lines?.map((line) => (
                    <TableRow key={line.id}>
                      <TableCell>
                        <span className="font-mono text-sm">{line.account?.account_code}</span>
                        <span className="ml-2">{line.account?.account_name}</span>
                      </TableCell>
                      <TableCell>{line.description || "-"}</TableCell>
                      <TableCell className="text-right font-mono">
                        {line.debit > 0 ? `$${line.debit.toLocaleString()}` : "-"}
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        {line.credit > 0 ? `$${line.credit.toLocaleString()}` : "-"}
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="bg-muted/50 font-semibold">
                    <TableCell colSpan={2} className="text-right">
                      TOTALES
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      ${selectedEntry.total_debit?.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      ${selectedEntry.total_credit?.toLocaleString()}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
