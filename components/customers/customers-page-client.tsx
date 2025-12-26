"use client"

import { CustomersTable } from "@/components/customers/customers-table"
import { Button } from "@/components/ui/button"
import { ModuleHelpButton } from "@/components/ui/module-help-button"
import { Plus } from "lucide-react"
import Link from "next/link"
import { useTranslation } from "@/hooks/use-translation"

interface CustomersPageClientProps {
  customers: any[]
}

export function CustomersPageClient({ customers }: CustomersPageClientProps) {
  const { t } = useTranslation()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{t.customers.title}</h1>
          <p className="text-muted-foreground">{t.customers.subtitle}</p>
        </div>
        <div className="flex gap-2">
          <ModuleHelpButton moduleKey="customers" />
          <Link href="/dashboard/customers/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              {t.customers.new_customer}
            </Button>
          </Link>
        </div>
      </div>

      <CustomersTable customers={customers} />
    </div>
  )
}
