"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { useCurrency } from "@/lib/contexts/currency-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  RefreshCw,
  TrendingUp,
  ArrowRightLeft,
  Calendar,
  DollarSign,
  Globe,
  Clock,
  CheckCircle2,
  AlertCircle,
} from "lucide-react"
import { toast } from "sonner"

interface Currency {
  code: string
  name: string
  symbol: string
  is_base: boolean
  is_active: boolean
}

interface ExchangeRate {
  id: string
  from_currency_code: string
  to_currency_code: string
  rate: number
  effective_date: string
  source: string
  updated_at: string
}

export default function ExchangeRatesPage() {
  const { selectedCurrency, setSelectedCurrency, ratesMap, lastUpdate, updateRatesFromAPI, refreshRates } =
    useCurrency()

  const [currencies, setCurrencies] = useState<Currency[]>([])
  const [exchangeRates, setExchangeRates] = useState<ExchangeRate[]>([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)

  // Converter state
  const [convertFrom, setConvertFrom] = useState("COP")
  const [convertTo, setConvertTo] = useState("USD")
  const [convertAmount, setConvertAmount] = useState("1000000")
  const [convertedResult, setConvertedResult] = useState<number | null>(null)

  useEffect(() => {
    loadData()
  }, [])

  // Update conversion result when inputs change
  useEffect(() => {
    const amount = Number.parseFloat(convertAmount) || 0
    const key = `${convertFrom}_${convertTo}`
    const rate = ratesMap[key]

    if (rate && amount > 0) {
      setConvertedResult(amount * rate)
    } else if (convertFrom === convertTo) {
      setConvertedResult(amount)
    } else {
      setConvertedResult(null)
    }
  }, [convertFrom, convertTo, convertAmount, ratesMap])

  async function loadData() {
    setLoading(true)
    const supabase = createClient()

    const [currenciesRes, ratesRes] = await Promise.all([
      supabase.from("currencies").select("*").order("code"),
      supabase.from("exchange_rates").select("*").order("effective_date", { ascending: false }),
    ])

    if (currenciesRes.data) setCurrencies(currenciesRes.data)
    if (ratesRes.data) setExchangeRates(ratesRes.data)

    setLoading(false)
  }

  async function handleUpdateRates() {
    setUpdating(true)

    try {
      const success = await updateRatesFromAPI()

      if (success) {
        toast.success("Tasas de cambio actualizadas correctamente")
        await loadData()
      } else {
        toast.error("Error al actualizar tasas de cambio")
      }
    } catch (error) {
      console.error("[v0] Error updating rates:", error)
      toast.error("Error al conectar con el servidor")
    } finally {
      setUpdating(false)
    }
  }

  function swapCurrencies() {
    const temp = convertFrom
    setConvertFrom(convertTo)
    setConvertTo(temp)
  }

  function formatCurrencyValue(amount: number, currencyCode: string) {
    const localeMap: { [key: string]: string } = {
      COP: "es-CO",
      USD: "en-US",
      EUR: "de-DE",
      CNY: "zh-CN",
    }
    return new Intl.NumberFormat(localeMap[currencyCode] || "es-CO", {
      style: "currency",
      currency: currencyCode,
      minimumFractionDigits: currencyCode === "COP" ? 0 : 2,
      maximumFractionDigits: currencyCode === "COP" ? 0 : 2,
    }).format(amount)
  }

  const baseCurrency = currencies.find((c) => c.is_base)
  const activeCurrencies = currencies.filter((c) => c.is_active)

  // Get unique rates for the base currency
  const baseRates = exchangeRates
    .filter((rate) => rate.from_currency_code === baseCurrency?.code)
    .reduce((acc, rate) => {
      if (!acc.find((r) => r.to_currency_code === rate.to_currency_code)) {
        acc.push(rate)
      }
      return acc
    }, [] as ExchangeRate[])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Tasas de Cambio</h1>
          <p className="text-muted-foreground">Gestiona las divisas y consulta las tasas de cambio en tiempo real</p>
        </div>
        <div className="flex items-center gap-3">
          {lastUpdate && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              Última actualización: {new Date(lastUpdate).toLocaleDateString("es-CO")}
            </div>
          )}
          <Button onClick={handleUpdateRates} disabled={updating}>
            <RefreshCw className={`h-4 w-4 mr-2 ${updating ? "animate-spin" : ""}`} />
            Actualizar Tasas
          </Button>
        </div>
      </div>

      {/* Status Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="bg-gradient-to-br from-emerald-500/10 to-emerald-600/5 border-emerald-200/50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-500/20 rounded-lg">
                <DollarSign className="h-5 w-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Moneda Base</p>
                <p className="text-xl font-bold">{baseCurrency?.code || "COP"}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 border-blue-200/50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500/20 rounded-lg">
                <Globe className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Monedas Activas</p>
                <p className="text-xl font-bold">{activeCurrencies.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-amber-500/10 to-amber-600/5 border-amber-200/50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-500/20 rounded-lg">
                <TrendingUp className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">USD / COP</p>
                <p className="text-xl font-bold">
                  {ratesMap["USD_COP"] ? `$ ${ratesMap["USD_COP"].toLocaleString("es-CO")}` : "N/A"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 border-purple-200/50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-500/20 rounded-lg">
                {exchangeRates.length > 0 ? (
                  <CheckCircle2 className="h-5 w-5 text-purple-600" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-purple-600" />
                )}
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Estado</p>
                <p className="text-xl font-bold">{exchangeRates.length > 0 ? "Actualizado" : "Pendiente"}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Currency Converter */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ArrowRightLeft className="h-5 w-5" />
              Conversor de Divisas
            </CardTitle>
            <CardDescription>Convierte montos entre diferentes monedas</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4">
              <div className="space-y-2">
                <Label>Monto a convertir</Label>
                <Input
                  type="number"
                  value={convertAmount}
                  onChange={(e) => setConvertAmount(e.target.value)}
                  placeholder="Ingresa el monto"
                  className="text-lg"
                />
              </div>

              <div className="flex items-end gap-2">
                <div className="flex-1 space-y-2">
                  <Label>De</Label>
                  <Select value={convertFrom} onValueChange={setConvertFrom}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {activeCurrencies.map((currency) => (
                        <SelectItem key={currency.code} value={currency.code}>
                          {currency.symbol} {currency.code} - {currency.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Button variant="outline" size="icon" onClick={swapCurrencies} className="mb-0.5 bg-transparent">
                  <ArrowRightLeft className="h-4 w-4" />
                </Button>

                <div className="flex-1 space-y-2">
                  <Label>A</Label>
                  <Select value={convertTo} onValueChange={setConvertTo}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {activeCurrencies.map((currency) => (
                        <SelectItem key={currency.code} value={currency.code}>
                          {currency.symbol} {currency.code} - {currency.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Result */}
            <div className="p-4 bg-muted/50 rounded-lg border">
              <div className="text-sm text-muted-foreground mb-1">Resultado</div>
              <div className="text-3xl font-bold text-primary">
                {convertedResult !== null ? formatCurrencyValue(convertedResult, convertTo) : "Tasa no disponible"}
              </div>
              {ratesMap[`${convertFrom}_${convertTo}`] && (
                <div className="text-sm text-muted-foreground mt-2">
                  Tasa: 1 {convertFrom} = {ratesMap[`${convertFrom}_${convertTo}`].toFixed(6)} {convertTo}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Current Rates */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Tasas Actuales
            </CardTitle>
            <CardDescription>Tasas de cambio basadas en {baseCurrency?.code || "COP"}</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-16 bg-muted/50 rounded-lg animate-pulse" />
                ))}
              </div>
            ) : baseRates.length === 0 ? (
              <div className="text-center py-8">
                <AlertCircle className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                <p className="text-muted-foreground mb-4">No hay tasas de cambio registradas</p>
                <Button onClick={handleUpdateRates} size="sm">
                  Actualizar Ahora
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {baseRates.map((rate) => {
                  const targetCurrency = currencies.find((c) => c.code === rate.to_currency_code)
                  return (
                    <div
                      key={`${rate.from_currency_code}-${rate.to_currency_code}`}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary">
                          {targetCurrency?.symbol || rate.to_currency_code[0]}
                        </div>
                        <div>
                          <div className="font-semibold">
                            {rate.from_currency_code} → {rate.to_currency_code}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {targetCurrency?.name || rate.to_currency_code}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold font-mono">
                          {rate.rate < 1 ? rate.rate.toFixed(6) : rate.rate.toFixed(2)}
                        </div>
                        <div className="text-xs text-muted-foreground flex items-center gap-1 justify-end">
                          <Calendar className="h-3 w-3" />
                          {new Date(rate.effective_date).toLocaleDateString("es-CO")}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Exchange Rates Table */}
      <Card>
        <CardHeader>
          <CardTitle>Historial de Tasas de Cambio</CardTitle>
          <CardDescription>Todas las tasas registradas en el sistema</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Cargando...</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>De</TableHead>
                  <TableHead>A</TableHead>
                  <TableHead className="text-right">Tasa</TableHead>
                  <TableHead>Fecha Efectiva</TableHead>
                  <TableHead>Fuente</TableHead>
                  <TableHead>Última Actualización</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {exchangeRates.slice(0, 20).map((rate, index) => (
                  <TableRow key={`${rate.from_currency_code}-${rate.to_currency_code}-${index}`}>
                    <TableCell>
                      <Badge variant="outline">{rate.from_currency_code}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{rate.to_currency_code}</Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono font-semibold">
                      {rate.rate < 1
                        ? rate.rate.toFixed(6)
                        : rate.rate.toLocaleString("es-CO", { maximumFractionDigits: 2 })}
                    </TableCell>
                    <TableCell>{new Date(rate.effective_date).toLocaleDateString("es-CO")}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="text-xs">
                        {rate.source || "Manual"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(rate.updated_at).toLocaleString("es-CO")}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Info Card */}
      <Card className="bg-blue-50/50 dark:bg-blue-950/20 border-blue-200/50">
        <CardHeader>
          <CardTitle className="text-blue-700 dark:text-blue-400">Información sobre Tasas de Cambio</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-blue-800/80 dark:text-blue-300/80">
          <div className="flex items-start gap-2">
            <CheckCircle2 className="h-4 w-4 mt-0.5 text-blue-600" />
            <p>Las tasas se obtienen de ExchangeRate-API, un servicio confiable con datos de más de 160 monedas.</p>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle2 className="h-4 w-4 mt-0.5 text-blue-600" />
            <p>
              Se recomienda actualizar las tasas al menos una vez al día para mantener precisión en las conversiones.
            </p>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle2 className="h-4 w-4 mt-0.5 text-blue-600" />
            <p>
              La moneda base del sistema es {baseCurrency?.name || "Peso Colombiano"} ({baseCurrency?.code || "COP"}).
              Todas las transacciones se registran en esta moneda.
            </p>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle2 className="h-4 w-4 mt-0.5 text-blue-600" />
            <p>Puedes cambiar la moneda de visualización desde el selector en la barra superior del dashboard.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
