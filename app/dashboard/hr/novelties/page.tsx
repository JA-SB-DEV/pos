"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus } from 'lucide-react'
import { NoveltiesTable } from "@/components/hr/novelties-table"
import { NoveltyDialog } from "@/components/hr/novelty-dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function NoveltiesPage() {
  const [showDialog, setShowDialog] = useState(false)
  const [selectedNovelty, setSelectedNovelty] = useState<any>(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const [activeTab, setActiveTab] = useState("all")

  const handleEdit = (novelty: any) => {
    setSelectedNovelty(novelty)
    setShowDialog(true)
  }

  const handleClose = () => {
    setShowDialog(false)
    setSelectedNovelty(null)
    setRefreshKey(prev => prev + 1)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Novedades de Nómina</h1>
        <p className="text-muted-foreground">
          Registra horas extras, recargos, incapacidades, licencias y otras novedades
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Gestión de Novedades</CardTitle>
              <CardDescription>
                Todas las novedades que afectan el cálculo de nómina
              </CardDescription>
            </div>
            <Button onClick={() => setShowDialog(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Nueva Novedad
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-6">
              <TabsTrigger value="all">Todas</TabsTrigger>
              <TabsTrigger value="overtime">Horas Extras</TabsTrigger>
              <TabsTrigger value="surcharges">Recargos</TabsTrigger>
              <TabsTrigger value="leaves">Incapacidades</TabsTrigger>
              <TabsTrigger value="bonuses">Bonificaciones</TabsTrigger>
              <TabsTrigger value="other">Otros</TabsTrigger>
            </TabsList>
            
            <TabsContent value="all" className="mt-6">
              <NoveltiesTable key={`all-${refreshKey}`} filter="all" onEdit={handleEdit} />
            </TabsContent>
            
            <TabsContent value="overtime" className="mt-6">
              <NoveltiesTable key={`overtime-${refreshKey}`} filter="overtime" onEdit={handleEdit} />
            </TabsContent>
            
            <TabsContent value="surcharges" className="mt-6">
              <NoveltiesTable key={`surcharges-${refreshKey}`} filter="surcharges" onEdit={handleEdit} />
            </TabsContent>
            
            <TabsContent value="leaves" className="mt-6">
              <NoveltiesTable key={`leaves-${refreshKey}`} filter="leaves" onEdit={handleEdit} />
            </TabsContent>
            
            <TabsContent value="bonuses" className="mt-6">
              <NoveltiesTable key={`bonuses-${refreshKey}`} filter="bonuses" onEdit={handleEdit} />
            </TabsContent>
            
            <TabsContent value="other" className="mt-6">
              <NoveltiesTable key={`other-${refreshKey}`} filter="other" onEdit={handleEdit} />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <NoveltyDialog
        open={showDialog}
        onClose={handleClose}
        novelty={selectedNovelty}
      />
    </div>
  )
}
