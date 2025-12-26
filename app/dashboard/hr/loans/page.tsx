"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus } from 'lucide-react'
import { LoansTable } from "@/components/hr/loans-table"
import { LoanDialog } from "@/components/hr/loan-dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function LoansPage() {
  const [showDialog, setShowDialog] = useState(false)
  const [selectedLoan, setSelectedLoan] = useState<any>(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const [activeTab, setActiveTab] = useState("active")

  const handleEdit = (loan: any) => {
    setSelectedLoan(loan)
    setShowDialog(true)
  }

  const handleClose = () => {
    setShowDialog(false)
    setSelectedLoan(null)
    setRefreshKey(prev => prev + 1)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Préstamos y Libranzas</h1>
        <p className="text-muted-foreground">
          Gestiona préstamos a empleados con descuento automático en nómina
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Gestión de Préstamos</CardTitle>
              <CardDescription>
                Control de préstamos, libranzas y embargos con cuotas
              </CardDescription>
            </div>
            <Button onClick={() => setShowDialog(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Nuevo Préstamo
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="active">Activos</TabsTrigger>
              <TabsTrigger value="paid">Pagados</TabsTrigger>
              <TabsTrigger value="cancelled">Cancelados</TabsTrigger>
            </TabsList>
            
            <TabsContent value="active" className="mt-6">
              <LoansTable key={`active-${refreshKey}`} filter="active" onEdit={handleEdit} />
            </TabsContent>
            
            <TabsContent value="paid" className="mt-6">
              <LoansTable key={`paid-${refreshKey}`} filter="paid" onEdit={handleEdit} />
            </TabsContent>
            
            <TabsContent value="cancelled" className="mt-6">
              <LoansTable key={`cancelled-${refreshKey}`} filter="cancelled" onEdit={handleEdit} />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <LoanDialog
        open={showDialog}
        onClose={handleClose}
        loan={selectedLoan}
      />
    </div>
  )
}
