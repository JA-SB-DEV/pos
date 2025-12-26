import { createServerClient } from "@/lib/supabase/server"
import { PayrollPeriodsTable } from "@/components/hr/payroll-periods-table"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import Link from "next/link"
import { HelpButton } from "@/components/ui/help-button"

export default async function PayrollPage() {
  const supabase = await createServerClient()

  const { data: periods } = await supabase
    .from("payroll_period_summary")
    .select("*")
    .order("start_date", { ascending: false })
    .limit(12)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Nómina</h1>
          <p className="text-muted-foreground">Gestiona períodos y desprendibles de pago</p>
        </div>
        <div className="flex items-center gap-2">
          <HelpButton module="hr" />
          <Link href="/dashboard/hr/payroll/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nuevo Período
            </Button>
          </Link>
        </div>
      </div>

      <PayrollPeriodsTable periods={periods || []} />
    </div>
  )
}
