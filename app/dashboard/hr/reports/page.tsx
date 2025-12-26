"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PayrollSummaryReport } from "@/components/hr/reports/payroll-summary-report"
import { PayrollCostsReport } from "@/components/hr/reports/payroll-costs-report"
import { NoveltyReport } from "@/components/hr/reports/novelty-report"
import { AbsenteeismReport } from "@/components/hr/reports/absenteeism-report"
import { ARLCostsReport } from "@/components/hr/reports/arl-costs-report"
import { ProvisionsReport } from "@/components/hr/reports/provisions-report"

export default function PayrollReportsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Reportes de Nómina</h1>
        <p className="text-muted-foreground">
          Análisis completo de costos laborales, ausentismo y provisiones
        </p>
      </div>

      <Tabs defaultValue="summary" className="space-y-4">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="summary">Resumen General</TabsTrigger>
          <TabsTrigger value="costs">Costos Laborales</TabsTrigger>
          <TabsTrigger value="novelties">Horas Extras</TabsTrigger>
          <TabsTrigger value="absenteeism">Ausentismo</TabsTrigger>
          <TabsTrigger value="arl">Costos ARL</TabsTrigger>
          <TabsTrigger value="provisions">Provisiones</TabsTrigger>
        </TabsList>

        <TabsContent value="summary">
          <PayrollSummaryReport />
        </TabsContent>

        <TabsContent value="costs">
          <PayrollCostsReport />
        </TabsContent>

        <TabsContent value="novelties">
          <NoveltyReport />
        </TabsContent>

        <TabsContent value="absenteeism">
          <AbsenteeismReport />
        </TabsContent>

        <TabsContent value="arl">
          <ARLCostsReport />
        </TabsContent>

        <TabsContent value="provisions">
          <ProvisionsReport />
        </TabsContent>
      </Tabs>
    </div>
  )
}
