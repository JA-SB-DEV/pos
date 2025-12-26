'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useCurrency } from '@/lib/contexts/currency-context'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { DollarSign } from 'lucide-react'

interface Currency {
  code: string
  name: string
  symbol: string
}

export function CurrencySelector() {
  const [currencies, setCurrencies] = useState<Currency[]>([])
  const { selectedCurrency, setSelectedCurrency } = useCurrency()

  useEffect(() => {
    loadCurrencies()
  }, [])

  async function loadCurrencies() {
    const supabase = createClient()
    const { data } = await supabase
      .from('currencies')
      .select('code, name, symbol')
      .eq('is_active', true)
      .order('code')

    if (data) {
      setCurrencies(data)
    }
  }

  function handleCurrencyChange(value: string) {
    setSelectedCurrency(value)
  }

  return (
    <Select value={selectedCurrency} onValueChange={handleCurrencyChange}>
      <SelectTrigger className="w-[140px]">
        <DollarSign className="h-4 w-4 mr-2" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {currencies.map((currency) => (
          <SelectItem key={currency.code} value={currency.code}>
            {currency.symbol} {currency.code}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
