"use client"

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react"
import { createClient } from "@/lib/supabase/client"

interface ExchangeRate {
  from_currency_code: string
  to_currency_code: string
  rate: number
  effective_date: string
  source: string
}

interface CurrencyContextType {
  selectedCurrency: string
  setSelectedCurrency: (currency: string) => void
  formatAmount: (amount: number, originalCurrency?: string) => string
  convertAmount: (amount: number, from: string, to: string) => number
  exchangeRates: ExchangeRate[]
  ratesMap: { [key: string]: number }
  loading: boolean
  lastUpdate: string | null
  refreshRates: () => Promise<void>
  updateRatesFromAPI: () => Promise<boolean>
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined)

const DEFAULT_RATES: { [key: string]: number } = {
  COP_USD: 0.00024, // 1 COP = 0.00024 USD (approx 4200 COP per USD)
  COP_EUR: 0.00022, // 1 COP = 0.00022 EUR
  COP_CNY: 0.0017, // 1 COP = 0.0017 CNY
  USD_COP: 4200, // 1 USD = 4200 COP
  USD_EUR: 0.92,
  USD_CNY: 7.24,
  EUR_COP: 4550,
  EUR_USD: 1.09,
  EUR_CNY: 7.87,
  CNY_COP: 580,
  CNY_USD: 0.14,
  CNY_EUR: 0.13,
}

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [selectedCurrency, setSelectedCurrency] = useState<string>("COP")
  const [exchangeRates, setExchangeRates] = useState<ExchangeRate[]>([])
  const [ratesMap, setRatesMap] = useState<{ [key: string]: number }>(DEFAULT_RATES)
  const [loading, setLoading] = useState(true)
  const [lastUpdate, setLastUpdate] = useState<string | null>(null)

  const loadExchangeRates = useCallback(async () => {
    try {
      const supabase = createClient()
      const { data, error } = await supabase
        .from("exchange_rates")
        .select("*")
        .order("effective_date", { ascending: false })

      if (error) {
        console.error("[v0] Error loading exchange rates:", error)
        return
      }

      if (data && data.length > 0) {
        setExchangeRates(data)

        // Build rates map from DB data
        const rates: { [key: string]: number } = { ...DEFAULT_RATES }
        data.forEach((rate) => {
          const key = `${rate.from_currency_code}_${rate.to_currency_code}`
          rates[key] = rate.rate
        })
        setRatesMap(rates)

        // Get most recent update date
        const mostRecent = data[0]?.effective_date
        if (mostRecent) {
          setLastUpdate(mostRecent)
        }
      }
    } catch (error) {
      console.error("[v0] Error loading exchange rates:", error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // Load saved preference
    const saved = localStorage.getItem("preferred_currency")
    if (saved) {
      setSelectedCurrency(saved)
    }

    loadExchangeRates()
  }, [loadExchangeRates])

  useEffect(() => {
    // Save preference
    localStorage.setItem("preferred_currency", selectedCurrency)
  }, [selectedCurrency])

  const convertAmount = useCallback(
    (amount: number, from: string, to: string): number => {
      if (from === to || !amount) return amount

      const key = `${from}_${to}`
      const rate = ratesMap[key]

      if (rate) {
        return amount * rate
      }

      // If direct rate not found, try inverse
      const inverseKey = `${to}_${from}`
      const inverseRate = ratesMap[inverseKey]
      if (inverseRate && inverseRate !== 0) {
        return amount / inverseRate
      }

      // Try conversion through USD as intermediate
      if (from !== "USD" && to !== "USD") {
        const toUSD = ratesMap[`${from}_USD`]
        const fromUSD = ratesMap[`USD_${to}`]
        if (toUSD && fromUSD) {
          return amount * toUSD * fromUSD
        }
      }

      // Fallback: return original amount with warning
      console.warn(`[v0] No exchange rate found for ${from} to ${to}`)
      return amount
    },
    [ratesMap],
  )

  const formatAmount = useCallback(
    (amount: number, originalCurrency = "COP"): string => {
      const convertedAmount = convertAmount(amount, originalCurrency, selectedCurrency)

      const localeMap: { [key: string]: string } = {
        COP: "es-CO",
        USD: "en-US",
        EUR: "de-DE",
        CNY: "zh-CN",
      }

      const locale = localeMap[selectedCurrency] || "es-CO"

      return new Intl.NumberFormat(locale, {
        style: "currency",
        currency: selectedCurrency,
        minimumFractionDigits: selectedCurrency === "COP" ? 0 : 2,
        maximumFractionDigits: selectedCurrency === "COP" ? 0 : 2,
      }).format(convertedAmount)
    },
    [convertAmount, selectedCurrency],
  )

  const refreshRates = useCallback(async () => {
    setLoading(true)
    await loadExchangeRates()
  }, [loadExchangeRates])

  const updateRatesFromAPI = useCallback(async (): Promise<boolean> => {
    try {
      const response = await fetch("/api/exchange-rates/update")
      if (response.ok) {
        await loadExchangeRates()
        return true
      }
      return false
    } catch (error) {
      console.error("[v0] Error updating rates from API:", error)
      return false
    }
  }, [loadExchangeRates])

  return (
    <CurrencyContext.Provider
      value={{
        selectedCurrency,
        setSelectedCurrency,
        formatAmount,
        convertAmount,
        exchangeRates,
        ratesMap,
        loading,
        lastUpdate,
        refreshRates,
        updateRatesFromAPI,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  )
}

export function useCurrency() {
  const context = useContext(CurrencyContext)
  if (context === undefined) {
    throw new Error("useCurrency must be used within a CurrencyProvider")
  }
  return context
}
