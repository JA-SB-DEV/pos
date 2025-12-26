"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, Eye, FileText } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { PayrollPeriodsTable } from "@/components/hr/payroll-periods-table"
import { PayrollPeriodDialog } from "@/components/hr/payroll-period-dialog"
import { PayslipTemplate } from "@/components/hr/payslip-template"
import { createClient } from "@/lib/supabase/client"

export default function PayrollPeriodsPage() {
  const [showDialog, setShowDialog] = useState(false)
  const [selectedPeriod, setSelectedPeriod] = useState<any>(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const [showPreview, setShowPreview] = useState(false)
  const supabase = createClient()

  const handleEdit = (period: any) => {
    setSelectedPeriod(period)
    setShowDialog(true)
  }

  const handleClose = () => {
    setShowDialog(false)
    setSelectedPeriod(null)
    setRefreshKey(prev => prev + 1)
  }

  const examplePayroll = {
    payroll_number: "NOM-2024-001",
    base_salary: 2500000,
    transport_allowance: 162000,
    overtime_pay: 150000,
    surcharges: 80000,
    commissions: 200000,
    salary_bonuses: 100000,
    non_salary_bonuses: 50000,
    salary_viatics: 0,
    non_salary_viatics: 0,
    other_income: 0,
    gross_salary: 3242000,
    health_contribution: 100000,
    pension_contribution: 100000,
    solidarity_fund: 25000,
    withholding_tax: 45000,
    other_deductions: 0,
    garnishments: 0,
    total_deductions: 270000,
    net_salary: 2972000,
    severance: 208333,
    severance_interest: 25000,
    bonus: 208333,
    vacation: 104167,
    total_provisions: 545833,
    employer_health: 212500,
    employer_pension: 300000,
    employer_arl: 13050,
    compensation_fund: 100000,
    icbf: 75000,
    sena: 50000,
    total_employer_contributions: 750550,
    total_cost: 4268383,
    payment_date: new Date().toISOString(),
    payment_method: 'bank_transfer',
    status: 'paid'
  }
  
  const exampleEmployee = {
    first_name: "Juan",
    last_name: "Pérez García",
    employee_code: "EMP-001",
    tax_id: "1234567890",
    position: "Desarrollador Senior",
    department: "Tecnología",
    hire_date: "2022-01-15",
    contract_type: "indefinite",
    salary: 2500000,
    bank_account: "123-456789-01",
    eps_name: "Sura EPS",
    afp_name: "Protección",
    arl_risk_level: "I"
  }
  
  const examplePeriod = {
    period_name: "Noviembre 2024",
    start_date: "2024-11-01",
    end_date: "2024-11-30",
    payment_date: "2024-12-01"
  }
  
  const exampleLoans = [
    {
      id: "1",
      loan_number: "PREST-001",
      installment_number: 3,
      total_installments: 12,
      installment_amount: 50000
    }
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Períodos de Nómina</h1>
        <p className="text-muted-foreground">
          Gestiona y calcula los períodos de pago de nómina
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Períodos de Pago</CardTitle>
              <CardDescription>
                Crea períodos quincenales o mensuales y calcula la nómina automáticamente
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Dialog open={showPreview} onOpenChange={setShowPreview}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Eye className="h-4 w-4 mr-2" />
                    Ver Ejemplo Desprendible
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Ejemplo de Desprendible de Pago</DialogTitle>
                    <DialogDescription>
                      Vista previa de cómo se verá el desprendible de pago completo con todos los detalles
                    </DialogDescription>
                  </DialogHeader>
                  <div className="mt-4">
                    <PayslipTemplate 
                      payroll={examplePayroll}
                      employee={exampleEmployee}
                      period={examplePeriod}
                      loans={exampleLoans}
                      novelties={[]}
                    />
                  </div>
                  <div className="flex justify-end gap-2 mt-4">
                    <Button variant="outline" onClick={() => setShowPreview(false)}>
                      Cerrar
                    </Button>
                    <Button onClick={() => window.print()}>
                      <FileText className="h-4 w-4 mr-2" />
                      Imprimir Ejemplo
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
              
              <Button onClick={() => setShowDialog(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Nuevo Período
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <PayrollPeriodsTable key={refreshKey} onEdit={handleEdit} />
        </CardContent>
      </Card>

      <PayrollPeriodDialog
        open={showDialog}
        onClose={handleClose}
        period={selectedPeriod}
      />
    </div>
  )
}
