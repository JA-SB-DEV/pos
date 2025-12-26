import { Suspense } from "react"
import type { Metadata } from "next"
import { PipelineBoard } from "@/components/crm/pipeline-board"
import { PipelineStats } from "@/components/crm/pipeline-stats"
import { ModuleHelpButton } from "@/components/ui/module-help-button"

export const metadata: Metadata = {
  title: "Pipeline de Ventas - CRM",
  description: "Gestión del pipeline de ventas y oportunidades",
}

export default function CRMPipelinePage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Pipeline de Ventas</h1>
          <p className="text-muted-foreground mt-2">Gestiona tus oportunidades de venta desde prospecto hasta cierre</p>
        </div>
        <ModuleHelpButton moduleKey="crm" />
      </div>

      <Suspense fallback={<div>Cargando estadísticas...</div>}>
        <PipelineStats />
      </Suspense>

      <Suspense fallback={<div>Cargando pipeline...</div>}>
        <PipelineBoard />
      </Suspense>
    </div>
  )
}
