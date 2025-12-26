"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Progress } from "@/components/ui/progress"
import { X, ChevronRight, ChevronLeft } from "lucide-react"
import { useRouter } from "next/navigation"

interface TutorialStep {
  title: string
  description: string
  image?: string
  action?: {
    label: string
    href: string
  }
}

const tutorialSteps: TutorialStep[] = [
  {
    title: "Bienvenido a Kyros ERP",
    description:
      "Este es tu sistema de gestión empresarial completo. Te guiaremos a través de las funcionalidades principales.",
  },
  {
    title: "Panel de Control",
    description: "Aquí encontrarás las métricas más importantes de tu negocio: ventas, inventario, finanzas y más.",
    action: { label: "Ver Dashboard", href: "/dashboard" },
  },
  {
    title: "Clientes",
    description: "Gestiona tu cartera de clientes, personas naturales y empresas con toda su información de contacto.",
    action: { label: "Ver Clientes", href: "/dashboard/customers" },
  },
  {
    title: "Productos e Inventario",
    description: "Administra tu catálogo de productos, precios, stock y movimientos de inventario en tiempo real.",
    action: { label: "Ver Productos", href: "/dashboard/products" },
  },
  {
    title: "Facturación y Ventas",
    description: "Crea facturas, cotizaciones y órdenes de venta. Todo integrado con inventario y pagos.",
    action: { label: "Nueva Factura", href: "/dashboard/sales/new" },
  },
  {
    title: "Recursos Humanos",
    description: "Gestiona empleados, nómina, préstamos y todo lo relacionado con tu personal.",
    action: { label: "Ver Empleados", href: "/dashboard/hr" },
  },
  {
    title: "Reportes y Análisis",
    description:
      "Genera reportes detallados de ventas, gastos, inventario, nómina y más para tomar mejores decisiones.",
    action: { label: "Ver Reportes", href: "/dashboard/reports" },
  },
  {
    title: "Atajos de Teclado",
    description:
      "Usa atajos para trabajar más rápido: Ctrl+K (búsqueda), Ctrl+H (inicio), Ctrl+P (productos), Ctrl+N (nueva factura).",
  },
]

export function InteractiveTutorial() {
  const [isOpen, setIsOpen] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)
  const router = useRouter()

  useEffect(() => {
    // Verificar si el usuario ya vio el tutorial
    const hasSeenTutorial = localStorage.getItem("kyros-tutorial-completed")
    if (!hasSeenTutorial) {
      // Mostrar tutorial después de 2 segundos
      const timer = setTimeout(() => {
        setIsOpen(true)
      }, 2000)
      return () => clearTimeout(timer)
    }
  }, [])

  const handleNext = () => {
    if (currentStep < tutorialSteps.length - 1) {
      setCurrentStep(currentStep + 1)
    } else {
      handleComplete()
    }
  }

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleComplete = () => {
    localStorage.setItem("kyros-tutorial-completed", "true")
    setIsOpen(false)
  }

  const handleSkip = () => {
    localStorage.setItem("kyros-tutorial-completed", "true")
    setIsOpen(false)
  }

  const handleActionClick = (href: string) => {
    router.push(href)
    handleComplete()
  }

  const progress = ((currentStep + 1) / tutorialSteps.length) * 100
  const step = tutorialSteps[currentStep]

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-2xl">{step.title}</DialogTitle>
            <Button variant="ghost" size="icon" onClick={handleSkip}>
              <X className="h-4 w-4" />
            </Button>
          </div>
          <div className="space-y-2">
            <Progress value={progress} className="h-2" />
            <p className="text-sm text-muted-foreground">
              Paso {currentStep + 1} de {tutorialSteps.length}
            </p>
          </div>
        </DialogHeader>

        <div className="py-6">
          <DialogDescription className="text-base leading-relaxed">{step.description}</DialogDescription>

          {step.image && (
            <div className="mt-4 rounded-lg border bg-muted p-4">
              <img src={step.image || "/placeholder.svg"} alt={step.title} className="w-full rounded" />
            </div>
          )}

          {step.action && (
            <Button
              className="mt-4 w-full bg-transparent"
              variant="outline"
              onClick={() => handleActionClick(step.action!.href)}
            >
              {step.action.label}
            </Button>
          )}
        </div>

        <DialogFooter className="flex justify-between">
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleSkip}>
              Saltar tutorial
            </Button>
          </div>
          <div className="flex gap-2">
            {currentStep > 0 && (
              <Button variant="outline" onClick={handlePrevious}>
                <ChevronLeft className="h-4 w-4 mr-1" />
                Anterior
              </Button>
            )}
            <Button onClick={handleNext}>
              {currentStep < tutorialSteps.length - 1 ? (
                <>
                  Siguiente
                  <ChevronRight className="h-4 w-4 ml-1" />
                </>
              ) : (
                "Finalizar"
              )}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
