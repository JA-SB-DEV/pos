"use client"

import { useEffect, useState } from "react"
import { createBrowserClient } from "@/lib/supabase/client"
import { Card } from "@/components/ui/card"
import { TrendingUp, Target, Clock, CheckCircle } from "lucide-react"
import { useCurrency } from "@/lib/contexts/currency-context"

export function PipelineStats() {
  const [stats, setStats] = useState({
    totalValue: 0,
    openOpportunities: 0,
    avgCloseTime: 0,
    conversionRate: 0,
  })
  const { formatAmount } = useCurrency()
  const [formattedValue, setFormattedValue] = useState("$0")
  const supabase = createBrowserClient()

  useEffect(() => {
    loadStats()
  }, [])

  useEffect(() => {
    async function updateFormattedValue() {
      const formatted = await formatAmount(stats.totalValue)
      setFormattedValue(formatted)
    }
    updateFormattedValue()
  }, [stats.totalValue, formatAmount])

  async function loadStats() {
    try {
      const { data: openOpps } = await supabase.from("crm_opportunities").select("value").eq("status", "open")

      const totalValue = openOpps?.reduce((sum, opp) => sum + (opp.value || 0), 0) || 0

      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

      const { data: recentOpps } = await supabase
        .from("crm_opportunities")
        .select("status")
        .gte("created_at", thirtyDaysAgo.toISOString())

      const won = recentOpps?.filter((o) => o.status === "won").length || 0
      const total = recentOpps?.length || 1
      const conversionRate = (won / total) * 100

      setStats({
        totalValue,
        openOpportunities: openOpps?.length || 0,
        avgCloseTime: 15,
        conversionRate,
      })
    } catch (error) {
      console.error("[v0] Error loading stats:", error)
    }
  }

  return (
    <div className="grid gap-4 md:grid-cols-4">
      <Card className="p-6">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-lg bg-blue-500/10">
            <TrendingUp className="h-6 w-6 text-blue-500" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Valor del Pipeline</p>
            <p className="text-2xl font-bold">{formattedValue}</p>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-lg bg-purple-500/10">
            <Target className="h-6 w-6 text-purple-500" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Oportunidades Abiertas</p>
            <p className="text-2xl font-bold">{stats.openOpportunities}</p>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-lg bg-orange-500/10">
            <Clock className="h-6 w-6 text-orange-500" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Tiempo Promedio de Cierre</p>
            <p className="text-2xl font-bold">{stats.avgCloseTime} días</p>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-lg bg-green-500/10">
            <CheckCircle className="h-6 w-6 text-green-500" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Tasa de Conversión</p>
            <p className="text-2xl font-bold">{stats.conversionRate.toFixed(1)}%</p>
          </div>
        </div>
      </Card>
    </div>
  )
}
