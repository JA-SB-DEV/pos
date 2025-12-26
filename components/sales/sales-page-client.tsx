"use client"

import { SalesTable } from "@/components/sales/sales-table"
import { Button } from "@/components/ui/button"
import { ModuleHelpButton } from "@/components/ui/module-help-button"
import { Plus } from "lucide-react"
import Link from "next/link"
import { useTranslation } from "@/hooks/use-translation"

interface SalesPageClientProps {
  invoices: any[]
}

export function SalesPageClient({ invoices }: SalesPageClientProps) {
  const { t } = useTranslation()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{t.sales.title}</h1>
          <p className="text-muted-foreground">{t.sales.subtitle}</p>
        </div>
        <div className="flex gap-2">
          <ModuleHelpButton moduleKey="sales" />
          <Link href="/dashboard/sales/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              {t.sales.new_sale}
            </Button>
          </Link>
        </div>
      </div>

      <SalesTable invoices={invoices} />
    </div>
  )
}
