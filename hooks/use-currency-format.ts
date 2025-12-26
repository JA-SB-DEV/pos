"use client"

import { useCurrency } from "@/lib/contexts/currency-context"

export function useCurrencyFormat() {
  const { selectedCurrency, convertAmount, loading, ratesMap } = useCurrency()

  const formatCOP = (amount: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const formatWithConversion = (amount: number, fromCurrency = "COP"): string => {
    if (selectedCurrency === fromCurrency) {
      return formatCOP(amount)
    }

    const converted = convertAmount(amount, fromCurrency, selectedCurrency)

    const localeMap: { [key: string]: string } = {
      USD: "en-US",
      EUR: "de-DE",
      CNY: "zh-CN",
      COP: "es-CO",
    }
    const locale = localeMap[selectedCurrency] || "es-CO"

    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: selectedCurrency,
      minimumFractionDigits: selectedCurrency === "COP" ? 0 : 2,
      maximumFractionDigits: selectedCurrency === "COP" ? 0 : 2,
    }).format(converted)
  }

  const formatWithEquivalent = (amount: number, fromCurrency = "COP"): string => {
    const originalFormatted = formatCOP(amount)

    if (selectedCurrency === "COP") {
      return originalFormatted
    }

    const converted = convertAmount(amount, fromCurrency, selectedCurrency)

    const localeMap: { [key: string]: string } = {
      USD: "en-US",
      EUR: "de-DE",
      CNY: "zh-CN",
    }
    const locale = localeMap[selectedCurrency] || "es-CO"

    const equivalentFormatted = new Intl.NumberFormat(locale, {
      style: "currency",
      currency: selectedCurrency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(converted)

    return `${originalFormatted} (≈ ${equivalentFormatted})`
  }

  const getExchangeRate = (from: string, to: string): number | null => {
    const key = `${from}_${to}`
    return ratesMap[key] || null
  }

  return {
    formatCOP,
    formatAmount,
    formatWithConversion,
    formatWithEquivalent,
    getExchangeRate,
    convertAmount,
    selectedCurrency,
    loading,
  }
}
