"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { EmployeesTab } from "@/components/hr/employees-tab"
import { PayrollTab } from "@/components/hr/payroll-tab"
import { Shield, Calendar, FileText } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ModuleHelpButton } from "@/components/ui/module-help-button"

export default function HRPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Recursos Humanos</h1>
          <p className="text-muted-foreground">Gestiona empleados y nóminas</p>
        </div>
        <div className="flex gap-2">
          <ModuleHelpButton moduleKey="hr" />
          <Link href="/dashboard/hr/arl-risk-levels">
            <Button variant="outline" size="sm">
              <Shield className="h-4 w-4 mr-2" />
              Riesgo ARL
            </Button>
          </Link>
          <Link href="/dashboard/hr/novelties">
            <Button variant="outline" size="sm">
              <FileText className="h-4 w-4 mr-2" />
              Novedades
            </Button>
          </Link>
          <Link href="/dashboard/hr/payroll/periods">
            <Button variant="outline" size="sm">
              <Calendar className="h-4 w-4 mr-2" />
              Períodos
            </Button>
          </Link>
        </div>
      </div>

      <Tabs defaultValue="employees" className="space-y-4">
        <TabsList>
          <TabsTrigger value="employees">Empleados</TabsTrigger>
          <TabsTrigger value="payroll">Nómina</TabsTrigger>
        </TabsList>

        <TabsContent value="employees">
          <EmployeesTab />
        </TabsContent>

        <TabsContent value="payroll">
          <PayrollTab />
        </TabsContent>
      </Tabs>
    </div>
  )
}
