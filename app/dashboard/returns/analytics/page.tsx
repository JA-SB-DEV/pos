import { createServerClient } from "@/lib/supabase/server"
import { ReturnsAnalytics } from "@/components/returns/returns-analytics"

export default async function ReturnsAnalyticsPage() {
  const supabase = await createServerClient()

  const [{ data: byProduct }, { data: byReason }, { data: trends }, { data: metrics }] = await Promise.all([
    supabase.from("returns_by_product").select("*").limit(10),
    supabase.from("returns_by_reason").select("*"),
    supabase.from("returns_monthly_trends").select("*").limit(12),
    supabase.rpc("get_returns_metrics"),
  ])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Analytics de Devoluciones</h1>
        <p className="text-muted-foreground">Análisis completo de devoluciones y tendencias</p>
      </div>

      <ReturnsAnalytics
        byProduct={byProduct || []}
        byReason={byReason || []}
        trends={trends || []}
        metrics={metrics?.[0] || {}}
      />
    </div>
  )
}
