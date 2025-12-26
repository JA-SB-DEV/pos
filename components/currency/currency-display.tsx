'use client'

import { useEffect, useState } from 'react'
import { useCurrency } from '@/lib/contexts/currency-context'

interface CurrencyDisplayProps {
  amount: number
  className?: string
  showEquivalent?: boolean
}

export function CurrencyDisplay({ 
  amount, 
  className = '',
  showEquivalent = true
}: CurrencyDisplayProps) {
  const { selectedCurrency, convertAmount } = useCurrency()
  const [copFormatted, setCopFormatted] = useState<string>('...')
  const [equivalentFormatted, setEquivalentFormatted] = useState<string>('')

  useEffect(() => {
    // Format COP amount
    const copAmount = new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount)
    setCopFormatted(copAmount)

    // Calculate and format equivalent if not COP
    if (showEquivalent && selectedCurrency !== 'COP') {
      convertAmount(amount, 'COP', selectedCurrency).then((converted) => {
        const localeMap: { [key: string]: string } = {
          USD: 'en-US',
          CNY: 'zh-CN'
        }
        const locale = localeMap[selectedCurrency] || 'es-CO'
        
        const formatted = new Intl.NumberFormat(locale, {
          style: 'currency',
          currency: selectedCurrency,
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        }).format(converted)
        
        setEquivalentFormatted(formatted)
      })
    } else {
      setEquivalentFormatted('')
    }
  }, [amount, selectedCurrency, showEquivalent])

  return (
    <span className={className}>
      <span className="font-medium">{copFormatted}</span>
      {equivalentFormatted && (
        <span className="text-xs text-muted-foreground ml-2">
          (≈ {equivalentFormatted})
        </span>
      )}
    </span>
  )
}
