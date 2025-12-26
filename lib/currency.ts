import { createClient } from '@/lib/supabase/client'

export type CurrencyCode = 'COP' | 'USD' | 'CNY'

export interface CurrencyInfo {
  code: CurrencyCode
  name: string
  symbol: string
  decimal_places: number
}

// Cache for exchange rates
let ratesCache: { [key: string]: number } = {}
let cacheTimestamp = 0
const CACHE_DURATION = 1000 * 60 * 60 // 1 hour

export async function getExchangeRate(from: string, to: string): Promise<number> {
  if (from === to) return 1

  const cacheKey = `${from}_${to}`
  const now = Date.now()

  // Return cached rate if still valid
  if (ratesCache[cacheKey] && now - cacheTimestamp < CACHE_DURATION) {
    return ratesCache[cacheKey]
  }

  // Fetch from database
  const supabase = createClient()
  const { data } = await supabase
    .from('exchange_rates')
    .select('rate')
    .eq('from_currency_code', from)
    .eq('to_currency_code', to)
    .order('effective_date', { ascending: false })
    .limit(1)
    .single()

  const rate = data?.rate || 1
  
  // Update cache
  ratesCache[cacheKey] = rate
  if (Object.keys(ratesCache).length === 1) {
    cacheTimestamp = now
  }

  return rate
}

export async function convertCurrency(
  amount: number,
  from: string,
  to: string
): Promise<number> {
  if (from === to) return amount
  const rate = await getExchangeRate(from, to)
  return amount * rate
}

export function formatCurrency(
  amount: number,
  currencyCode: string = 'COP'
): string {
  const localeMap: { [key: string]: string } = {
    COP: 'es-CO',
    USD: 'en-US',
    CNY: 'zh-CN'
  }

  const locale = localeMap[currencyCode] || 'es-CO'

  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currencyCode,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(amount)
}

export async function formatCurrencyWithConversion(
  amount: number,
  originalCurrency: string,
  displayCurrency: string
): Promise<string> {
  if (originalCurrency === displayCurrency) {
    return formatCurrency(amount, displayCurrency)
  }

  const convertedAmount = await convertCurrency(amount, originalCurrency, displayCurrency)
  return formatCurrency(convertedAmount, displayCurrency)
}
