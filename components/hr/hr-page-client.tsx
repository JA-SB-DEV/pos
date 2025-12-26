"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { EmployeesTable } from "@/components/hr/employees-table"
import { ModuleHelpButton } from "@/components/ui/module-help-button"
import { useTranslation } from "@/hooks/use-translation"

interface HRPageClientProps {
  employees: any[]
  arlRiskLevels: any[]
  locations: any[]
}

export function HRPageClient({ employees, arlRiskLevels, locations }: HRPageClientProps) {
  const { t } = useTranslation()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{t.hr.title}</h1>
          <p className="text-muted-foreground">{t.hr.subtitle}</p>
        </div>
        <ModuleHelpButton moduleKey="hr" />
      </div>

      <Tabs defaultValue="employees" className="space-y-4">
        <TabsList>
          <TabsTrigger value="employees">{t.nav.employees}</TabsTrigger>
        </TabsList>

        <TabsContent value="employees">
          <EmployeesTable employees={employees} arlRiskLevels={arlRiskLevels} locations={locations} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
