"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  GripVertical,
  X,
  Plus,
  Settings2,
  Save,
  RotateCcw,
  BarChart3,
  PieChart,
  TrendingUp,
  Users,
  Package,
  DollarSign,
  Clock,
  Activity,
} from "lucide-react"
import { useTranslation } from "@/hooks/use-translation"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

export interface Widget {
  id: string
  type: string
  title: string
  size: "small" | "medium" | "large"
  visible: boolean
}

const defaultWidgets: Widget[] = [
  { id: "stats", type: "stats", title: "Estadísticas", size: "large", visible: true },
  { id: "charts", type: "charts", title: "Gráficas", size: "large", visible: true },
  { id: "top-products", type: "top-products", title: "Top Productos", size: "medium", visible: true },
  { id: "accounts", type: "accounts", title: "Cuentas", size: "medium", visible: true },
  { id: "activity", type: "activity", title: "Actividad Reciente", size: "large", visible: true },
]

const availableWidgets = [
  { type: "stats", title: "Estadísticas Generales", icon: TrendingUp, description: "KPIs principales del negocio" },
  { type: "charts", title: "Gráficas de Ventas", icon: BarChart3, description: "Visualización de ingresos y gastos" },
  { type: "top-products", title: "Productos Top", icon: Package, description: "Los productos más vendidos" },
  { type: "accounts", title: "Cuentas por Cobrar/Pagar", icon: DollarSign, description: "Análisis de cartera" },
  { type: "activity", title: "Actividad Reciente", icon: Activity, description: "Últimas transacciones" },
  { type: "customers", title: "Mejores Clientes", icon: Users, description: "Clientes con más compras" },
  { type: "pending", title: "Pendientes", icon: Clock, description: "Tareas y aprobaciones pendientes" },
  { type: "pie-chart", title: "Distribución", icon: PieChart, description: "Gráfico circular de categorías" },
]

interface DraggableDashboardProps {
  children: React.ReactNode[]
  onLayoutChange?: (widgets: Widget[]) => void
}

export function DraggableDashboard({ children, onLayoutChange }: DraggableDashboardProps) {
  const [widgets, setWidgets] = useState<Widget[]>(defaultWidgets)
  const [isCustomizing, setIsCustomizing] = useState(false)
  const [draggedWidget, setDraggedWidget] = useState<string | null>(null)
  const [showAddWidget, setShowAddWidget] = useState(false)
  const { t } = useTranslation()

  // Load saved layout from localStorage
  useEffect(() => {
    const savedLayout = localStorage.getItem("kyros-dashboard-layout")
    if (savedLayout) {
      try {
        setWidgets(JSON.parse(savedLayout))
      } catch (e) {
        console.error("Error loading dashboard layout:", e)
      }
    }
  }, [])

  const handleDragStart = (e: React.DragEvent, widgetId: string) => {
    setDraggedWidget(widgetId)
    e.dataTransfer.effectAllowed = "move"
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = "move"
  }

  const handleDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault()
    if (!draggedWidget || draggedWidget === targetId) return

    const newWidgets = [...widgets]
    const draggedIndex = newWidgets.findIndex((w) => w.id === draggedWidget)
    const targetIndex = newWidgets.findIndex((w) => w.id === targetId)

    if (draggedIndex !== -1 && targetIndex !== -1) {
      const [removed] = newWidgets.splice(draggedIndex, 1)
      newWidgets.splice(targetIndex, 0, removed)
      setWidgets(newWidgets)
    }

    setDraggedWidget(null)
  }

  const handleRemoveWidget = (widgetId: string) => {
    setWidgets(widgets.map((w) => (w.id === widgetId ? { ...w, visible: false } : w)))
  }

  const handleAddWidget = (type: string) => {
    const widgetTemplate = availableWidgets.find((w) => w.type === type)
    if (!widgetTemplate) return

    // Check if widget already exists
    const existingWidget = widgets.find((w) => w.type === type)
    if (existingWidget) {
      setWidgets(widgets.map((w) => (w.type === type ? { ...w, visible: true } : w)))
    } else {
      setWidgets([
        ...widgets,
        {
          id: `${type}-${Date.now()}`,
          type,
          title: widgetTemplate.title,
          size: "medium",
          visible: true,
        },
      ])
    }
    setShowAddWidget(false)
  }

  const handleSaveLayout = () => {
    localStorage.setItem("kyros-dashboard-layout", JSON.stringify(widgets))
    setIsCustomizing(false)
    onLayoutChange?.(widgets)
  }

  const handleResetLayout = () => {
    setWidgets(defaultWidgets)
    localStorage.removeItem("kyros-dashboard-layout")
  }

  const visibleWidgets = widgets.filter((w) => w.visible)

  // Map widget types to children components
  const getChildByType = (type: string, index: number) => {
    const childIndex = defaultWidgets.findIndex((w) => w.type === type)
    return childIndex !== -1 && childIndex < children.length ? children[childIndex] : null
  }

  return (
    <div className="space-y-4">
      {/* Customization Toolbar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {isCustomizing && (
            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
              {t.dashboard.drag_to_reorder}
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-2">
          {isCustomizing ? (
            <>
              <Button variant="outline" size="sm" onClick={handleResetLayout}>
                <RotateCcw className="h-4 w-4 mr-2" />
                {t.dashboard.reset_layout}
              </Button>
              <Dialog open={showAddWidget} onOpenChange={setShowAddWidget}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Plus className="h-4 w-4 mr-2" />
                    {t.dashboard.add_widget}
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{t.dashboard.add_widget}</DialogTitle>
                    <DialogDescription>Selecciona un widget para agregar al dashboard</DialogDescription>
                  </DialogHeader>
                  <div className="grid grid-cols-2 gap-3 py-4">
                    {availableWidgets.map((widget) => {
                      const isActive = widgets.some((w) => w.type === widget.type && w.visible)
                      return (
                        <button
                          key={widget.type}
                          onClick={() => !isActive && handleAddWidget(widget.type)}
                          disabled={isActive}
                          className={cn(
                            "flex items-start gap-3 p-3 rounded-lg border text-left transition-colors",
                            isActive
                              ? "opacity-50 cursor-not-allowed bg-muted"
                              : "hover:bg-accent hover:border-primary/30",
                          )}
                        >
                          <widget.icon className="h-5 w-5 mt-0.5 text-primary" />
                          <div>
                            <p className="font-medium text-sm">{widget.title}</p>
                            <p className="text-xs text-muted-foreground">{widget.description}</p>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </DialogContent>
              </Dialog>
              <Button size="sm" onClick={handleSaveLayout}>
                <Save className="h-4 w-4 mr-2" />
                {t.dashboard.save_layout}
              </Button>
            </>
          ) : (
            <Button variant="outline" size="sm" onClick={() => setIsCustomizing(true)}>
              <Settings2 className="h-4 w-4 mr-2" />
              {t.dashboard.customize}
            </Button>
          )}
        </div>
      </div>

      {/* Widgets Grid */}
      <div className="space-y-6">
        {visibleWidgets.map((widget, index) => {
          const childComponent = getChildByType(widget.type, index)

          if (!childComponent) return null

          return (
            <div
              key={widget.id}
              draggable={isCustomizing}
              onDragStart={(e) => handleDragStart(e, widget.id)}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, widget.id)}
              className={cn(
                "relative transition-all duration-200",
                isCustomizing && "cursor-move",
                draggedWidget === widget.id && "opacity-50 scale-[0.98]",
                draggedWidget &&
                  draggedWidget !== widget.id &&
                  "hover:ring-2 hover:ring-primary/50 hover:ring-offset-2",
              )}
            >
              {isCustomizing && (
                <div className="absolute -top-2 -left-2 z-10 flex items-center gap-1">
                  <div className="p-1 rounded bg-primary text-primary-foreground cursor-grab active:cursor-grabbing">
                    <GripVertical className="h-4 w-4" />
                  </div>
                </div>
              )}
              {isCustomizing && (
                <button
                  onClick={() => handleRemoveWidget(widget.id)}
                  className="absolute -top-2 -right-2 z-10 p-1 rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90 transition-colors"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
              {childComponent}
            </div>
          )
        })}
      </div>
    </div>
  )
}
