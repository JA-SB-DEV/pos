"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ProfileSettings } from "@/components/settings/profile-settings"
import { ThemeSettings } from "@/components/settings/theme-settings"
import { PrintTemplatesSettings } from "@/components/settings/print-templates-settings"
import IntegrationsPage from "./integrations/page"
import { ModuleHelpButton } from "@/components/ui/module-help-button"

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Configuración</h1>
          <p className="text-muted-foreground">Gestiona tu perfil y preferencias del sistema</p>
        </div>
        <ModuleHelpButton moduleKey="settings" />
      </div>

      <Tabs defaultValue="profile" className="space-y-4">
        <TabsList>
          <TabsTrigger value="profile">Perfil</TabsTrigger>
          <TabsTrigger value="theme">Apariencia</TabsTrigger>
          <TabsTrigger value="print">Plantillas de Impresión</TabsTrigger>
          <TabsTrigger value="integrations">Integraciones</TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <ProfileSettings />
        </TabsContent>

        <TabsContent value="theme">
          <ThemeSettings />
        </TabsContent>

        <TabsContent value="print">
          <PrintTemplatesSettings />
        </TabsContent>

        <TabsContent value="integrations">
          <IntegrationsPage />
        </TabsContent>
      </Tabs>
    </div>
  )
}
