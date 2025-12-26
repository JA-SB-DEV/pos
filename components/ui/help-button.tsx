"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { HelpCircle } from "lucide-react"

interface HelpContent {
  title: string
  description: string
  sections?: {
    title: string
    content: string
  }[]
}

const helpContent: Record<string, HelpContent> = {
  users: {
    title: "Gestión de Usuarios y Permisos",
    description: "Administra los usuarios del sistema y sus permisos de acceso.",
    sections: [
      {
        title: "Crear Usuario",
        content:
          "Haz clic en 'Nuevo Usuario' para agregar un nuevo usuario al sistema. Completa el email, contraseña y nombre completo.",
      },
      {
        title: "Gestionar Permisos",
        content:
          "Haz clic en el botón 'Permisos' de cada usuario para asignar o revocar permisos. Puedes usar la barra de búsqueda para encontrar permisos específicos.",
      },
      {
        title: "Módulos de Permisos",
        content:
          "Los permisos están organizados por módulos. Puedes seleccionar todos los permisos de un módulo con el botón 'Seleccionar Módulo'.",
      },
    ],
  },
  finance: {
    title: "Dashboard Financiero",
    description: "Visualiza el estado financiero de tu empresa en tiempo real.",
    sections: [
      {
        title: "KPIs Principales",
        content:
          "Los indicadores muestran ingresos, gastos, utilidad neta, cuentas por cobrar, cuentas por pagar y flujo de caja del mes actual.",
      },
      {
        title: "Gráficas",
        content:
          "Las gráficas muestran la evolución de los últimos 6 meses. Puedes descargar cada gráfica como imagen JPG haciendo clic en el botón de descarga.",
      },
      {
        title: "Datos en Tiempo Real",
        content:
          "Los datos se actualizan automáticamente al cargar la página. Provienen de las facturas de venta y los gastos registrados.",
      },
    ],
  },
  inventory: {
    title: "Gestión de Inventario",
    description: "Controla el stock de productos en tus bodegas.",
    sections: [
      {
        title: "Stock Actual",
        content: "Visualiza las cantidades disponibles de cada producto en cada bodega.",
      },
      {
        title: "Transferencias",
        content: "Mueve productos entre bodegas usando el módulo de transferencias.",
      },
      {
        title: "Valorización",
        content: "Consulta el valor total del inventario usando diferentes métodos de costeo.",
      },
    ],
  },
  sales: {
    title: "Módulo de Ventas",
    description: "Gestiona cotizaciones, facturas y el proceso de venta.",
    sections: [
      {
        title: "Nueva Factura",
        content: "Crea facturas de venta seleccionando cliente, productos y condiciones de pago.",
      },
      {
        title: "Estados de Pago",
        content: "Las facturas pueden estar pendientes, parcialmente pagadas o pagadas completamente.",
      },
      {
        title: "Exportar",
        content: "Puedes exportar el listado de facturas a Excel para análisis externo.",
      },
    ],
  },
  crm: {
    title: "CRM - Gestión de Clientes",
    description: "Administra relaciones con clientes y oportunidades de negocio.",
    sections: [
      {
        title: "Pipeline",
        content: "Visualiza las oportunidades de venta en un tablero kanban organizado por etapas.",
      },
      {
        title: "Campañas Email",
        content: "Crea y envía campañas de email marketing a tus contactos usando plantillas predefinidas.",
      },
      {
        title: "Interacciones",
        content: "Registra llamadas, reuniones y correos con cada cliente para un seguimiento completo.",
      },
    ],
  },
  hr: {
    title: "Recursos Humanos",
    description: "Gestiona empleados, nómina y asistencia.",
    sections: [
      {
        title: "Empleados",
        content: "Administra la información de los empleados incluyendo datos personales, cargo y salario.",
      },
      {
        title: "Nómina",
        content: "Calcula la nómina de cada período incluyendo devengados, deducciones y aportes.",
      },
      {
        title: "Asistencia",
        content: "Registra y controla la asistencia de los empleados con geolocalización opcional.",
      },
    ],
  },
  default: {
    title: "Ayuda del Sistema",
    description: "Bienvenido al sistema de ayuda de Kyros ERP.",
    sections: [
      {
        title: "Navegación",
        content: "Usa el menú superior para navegar entre los diferentes módulos del sistema.",
      },
      {
        title: "Soporte",
        content: "Si necesitas ayuda adicional, contacta al administrador del sistema o usa el chat de asistente IA.",
      },
    ],
  },
}

interface HelpButtonProps {
  module?: string
  className?: string
}

export function HelpButton({ module = "default", className }: HelpButtonProps) {
  const [open, setOpen] = useState(false)
  const content = helpContent[module] || helpContent.default

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className={className}>
          <HelpCircle className="h-4 w-4 mr-2" />
          Ayuda
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{content.title}</DialogTitle>
          <DialogDescription>{content.description}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 mt-4">
          {content.sections?.map((section, index) => (
            <div key={index} className="space-y-1">
              <h4 className="font-semibold text-sm">{section.title}</h4>
              <p className="text-sm text-muted-foreground">{section.content}</p>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}
