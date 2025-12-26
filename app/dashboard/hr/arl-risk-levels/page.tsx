"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus } from 'lucide-react'
import { ARLRiskLevelsTable } from "@/components/hr/arl-risk-levels-table"
import { ARLRiskLevelDialog } from "@/components/hr/arl-risk-level-dialog"

export default function ARLRiskLevelsPage() {
  const [showDialog, setShowDialog] = useState(false)
  const [selectedLevel, setSelectedLevel] = useState<any>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const handleEdit = (level: any) => {
    setSelectedLevel(level)
    setShowDialog(true)
  }

  const handleClose = () => {
    setShowDialog(false)
    setSelectedLevel(null)
    setRefreshKey(prev => prev + 1)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Niveles de Riesgo ARL</h1>
        <p className="text-muted-foreground">
          Gestiona las clases de riesgo laboral y sus tarifas según normativa colombiana
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Clasificación de Riesgo Laboral</CardTitle>
              <CardDescription>
                Sistema de clasificación de riesgo para el cálculo de aportes ARL
              </CardDescription>
            </div>
            <Button onClick={() => setShowDialog(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Nuevo Nivel
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <ARLRiskLevelsTable key={refreshKey} onEdit={handleEdit} />
        </CardContent>
      </Card>

      <ARLRiskLevelDialog
        open={showDialog}
        onClose={handleClose}
        level={selectedLevel}
      />
    </div>
  )
}
