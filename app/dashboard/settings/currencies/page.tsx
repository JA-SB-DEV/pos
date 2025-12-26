'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { RefreshCw, TrendingUp, Calendar } from 'lucide-react'
import { toast } from 'sonner'
import { formatCurrency } from '@/lib/currency'

interface Currency {
  code: string
  name: string
  symbol: string
  is_base: boolean
  is_active: boolean
}

interface ExchangeRate {
  from_currency_code: string
  to_currency_code: string
  rate: number
  effective_date: string
  source: string
  updated_at: string
}

export default function CurrenciesPage() {
  const [currencies, setCurrencies] = useState<Currency[]>([])
  const [exchangeRates, setExchangeRates] = useState<ExchangeRate[]>([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    setLoading(true)
    const supabase = createClient()

    const [currenciesRes, ratesRes] = await Promise.all([
      supabase
        .from('currencies')
        .select('*')
        .order('code'),
      supabase
        .from('exchange_rates')
        .select('*')
        .order('effective_date', { ascending: false })
        .limit(10)
    ])

    if (currenciesRes.data) setCurrencies(currenciesRes.data)
    if (ratesRes.data) setExchangeRates(ratesRes.data)
    
    setLoading(false)
  }

  async function updateExchangeRates() {
    setUpdating(true)
    
    try {
      const response = await fetch('/api/exchange-rates/update')
      const data = await response.json()

      if (response.ok) {
        toast.success('Tasas de cambio actualizadas correctamente')
        await loadData()
      } else {
        toast.error(data.error || 'Error al actualizar tasas de cambio')
      }
    } catch (error) {
      console.error('[v0] Error updating rates:', error)
      toast.error('Error al conectar con el servidor')
    } finally {
      setUpdating(false)
    }
  }

  const baseCurrency = currencies.find(c => c.is_base)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Gestión de Monedas</h1>
          <p className="text-muted-foreground">
            Administra las monedas y tasas de cambio del sistema
          </p>
        </div>
        <Button onClick={updateExchangeRates} disabled={updating}>
          <RefreshCw className={`h-4 w-4 mr-2 ${updating ? 'animate-spin' : ''}`} />
          Actualizar Tasas
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Monedas Activas</CardTitle>
            <CardDescription>
              Monedas disponibles en el sistema
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8 text-muted-foreground">Cargando...</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Código</TableHead>
                    <TableHead>Nombre</TableHead>
                    <TableHead>Símbolo</TableHead>
                    <TableHead>Estado</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {currencies.map((currency) => (
                    <TableRow key={currency.code}>
                      <TableCell className="font-mono font-semibold">
                        {currency.code}
                      </TableCell>
                      <TableCell>{currency.name}</TableCell>
                      <TableCell className="text-xl">{currency.symbol}</TableCell>
                      <TableCell>
                        {currency.is_base && (
                          <Badge variant="default">Base</Badge>
                        )}
                        {currency.is_active && !currency.is_base && (
                          <Badge variant="secondary">Activa</Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Tasas de Cambio Actuales</CardTitle>
            <CardDescription>
              Basadas en {baseCurrency?.code || 'COP'} como moneda base
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8 text-muted-foreground">Cargando...</div>
            ) : exchangeRates.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <TrendingUp className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No hay tasas de cambio registradas</p>
                <Button onClick={updateExchangeRates} className="mt-4" size="sm">
                  Actualizar Ahora
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {exchangeRates
                  .filter(rate => rate.from_currency_code === baseCurrency?.code)
                  .slice(0, 5)
                  .map((rate) => (
                    <div
                      key={`${rate.from_currency_code}-${rate.to_currency_code}`}
                      className="flex items-center justify-between p-3 border rounded-lg"
                    >
                      <div>
                        <div className="font-semibold">
                          {rate.from_currency_code} → {rate.to_currency_code}
                        </div>
                        <div className="text-sm text-muted-foreground flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(rate.effective_date).toLocaleDateString('es-CO')}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold">
                          {rate.rate.toFixed(4)}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {rate.source}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Conversión Rápida</CardTitle>
          <CardDescription>
            Ejemplo de conversión usando las tasas actuales
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            {currencies
              .filter(c => c.is_active)
              .map((currency) => {
                const rate = exchangeRates.find(
                  r => r.from_currency_code === baseCurrency?.code && 
                       r.to_currency_code === currency.code
                )
                const amount = rate ? 1000000 * rate.rate : 1000000
                
                return (
                  <Card key={currency.code}>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <div className="text-sm text-muted-foreground mb-2">
                          {baseCurrency?.symbol} 1,000,000 {baseCurrency?.code}
                        </div>
                        <div className="text-2xl font-bold">
                          {formatCurrency(amount, currency.code)}
                        </div>
                        <div className="text-sm text-muted-foreground mt-2">
                          {currency.name}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
          </div>
        </CardContent>
      </Card>

      <Card className="bg-muted/50">
        <CardHeader>
          <CardTitle>Información Importante</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex items-start gap-2">
            <div className="h-2 w-2 rounded-full bg-primary mt-1.5" />
            <p>
              Las tasas de cambio se actualizan desde ExchangeRate-API, un servicio
              gratuito que proporciona tasas oficiales.
            </p>
          </div>
          <div className="flex items-start gap-2">
            <div className="h-2 w-2 rounded-full bg-primary mt-1.5" />
            <p>
              Las tasas se actualizan una vez al día. Puedes actualizar manualmente
              haciendo clic en el botón "Actualizar Tasas".
            </p>
          </div>
          <div className="flex items-start gap-2">
            <div className="h-2 w-2 rounded-full bg-primary mt-1.5" />
            <p>
              Los usuarios no pueden modificar las tasas de cambio directamente
              por seguridad. Solo se actualizan desde la API oficial.
            </p>
          </div>
          <div className="flex items-start gap-2">
            <div className="h-2 w-2 rounded-full bg-primary mt-1.5" />
            <p>
              La moneda base es {baseCurrency?.name} ({baseCurrency?.code}). 
              Todas las conversiones se basan en esta moneda.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
