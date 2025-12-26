import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function GET() {
  try {
    console.log('[v0] Updating exchange rates...')
    
    const supabase = await createClient()

    // Get base currency (COP)
    const { data: baseCurrency } = await supabase
      .from('currencies')
      .select('code')
      .eq('is_base', true)
      .single()

    if (!baseCurrency) {
      return NextResponse.json({ error: 'No base currency found' }, { status: 400 })
    }

    const baseCode = baseCurrency.code

    // Get all active currencies
    const { data: currencies } = await supabase
      .from('currencies')
      .select('code')
      .eq('is_active', true)
      .neq('code', baseCode)

    if (!currencies || currencies.length === 0) {
      return NextResponse.json({ message: 'No currencies to update' })
    }

    // Fetch exchange rates from ExchangeRate-API (free, no key required)
    const response = await fetch(`https://open.er-api.com/v6/latest/${baseCode}`)
    
    if (!response.ok) {
      throw new Error(`Failed to fetch exchange rates: ${response.statusText}`)
    }

    const data = await response.json()
    
    if (data.result !== 'success') {
      throw new Error('API returned error result')
    }

    const rates = data.rates
    const effectiveDate = new Date().toISOString().split('T')[0]

    // Update exchange rates in database
    const updates = []
    for (const currency of currencies) {
      const rate = rates[currency.code]
      
      if (rate) {
        // COP to target currency (direct rate)
        updates.push(
          supabase.from('exchange_rates').upsert({
            from_currency_code: baseCode,
            to_currency_code: currency.code,
            rate: rate,
            effective_date: effectiveDate,
            source: 'ExchangeRate-API',
            notes: 'Auto-updated from open.er-api.com'
          }, {
            onConflict: 'from_currency_code,to_currency_code,effective_date'
          })
        )

        // Target currency to COP (inverse rate)
        updates.push(
          supabase.from('exchange_rates').upsert({
            from_currency_code: currency.code,
            to_currency_code: baseCode,
            rate: 1 / rate,
            effective_date: effectiveDate,
            source: 'ExchangeRate-API',
            notes: 'Auto-updated from open.er-api.com (inverse)'
          }, {
            onConflict: 'from_currency_code,to_currency_code,effective_date'
          })
        )
      }
    }

    await Promise.all(updates)

    console.log('[v0] Exchange rates updated successfully')

    return NextResponse.json({ 
      message: 'Exchange rates updated successfully',
      updatedCurrencies: currencies.map(c => c.code),
      effectiveDate
    })
  } catch (error) {
    console.error('[v0] Error updating exchange rates:', error)
    return NextResponse.json({ 
      error: 'Failed to update exchange rates',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
