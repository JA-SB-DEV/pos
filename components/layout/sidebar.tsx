"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import {
  LayoutDashboard,
  Users,
  Package,
  ShoppingCart,
  CreditCard,
  DollarSign,
  Settings,
  BarChart3,
  Warehouse,
  ChevronDown,
  ChevronRight,
  ShoppingBag,
  Receipt,
  Wallet,
  HandCoins,
  TrendingUp,
  BarChart2,
  PieChart,
  Megaphone,
  ArrowLeftRight,
  Building2,
  FileText,
  UserCheck,
  Undo2,
  Clock,
  Coins,
  ChevronLeft,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

type MenuSection = {
  title: string
  items: {
    icon: any
    label: string
    href: string
  }[]
}

const menuSections: MenuSection[] = [
  {
    title: "Gestión",
    items: [
      { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
      { icon: BarChart3, label: "Reportes", href: "/dashboard/reports" },
    ],
  },
  {
    title: "Comercial",
    items: [
      { icon: Users, label: "Clientes", href: "/dashboard/customers" },
      { icon: PieChart, label: "Pipeline", href: "/dashboard/crm/pipeline" },
      { icon: Megaphone, label: "Campañas", href: "/dashboard/crm/campaigns" },
      { icon: Receipt, label: "Cotizaciones", href: "/dashboard/quotes" },
      { icon: ShoppingCart, label: "Ventas", href: "/dashboard/sales" },
      { icon: Undo2, label: "Devoluciones", href: "/dashboard/returns" },
    ],
  },
  {
    title: "Logística",
    items: [
      { icon: Package, label: "Productos", href: "/dashboard/products" },
      { icon: Warehouse, label: "Inventario", href: "/dashboard/inventory" },
      { icon: ArrowLeftRight, label: "Transferencias", href: "/dashboard/inventory/transfers" },
      { icon: TrendingUp, label: "Valorización", href: "/dashboard/inventory/valuation" },
      { icon: ShoppingBag, label: "Compras", href: "/dashboard/purchases" },
    ],
  },
  {
    title: "Talento Humano",
    items: [
      { icon: UserCheck, label: "Empleados", href: "/dashboard/hr" },
      { icon: FileText, label: "Nómina", href: "/dashboard/hr/payroll/periods" },
      { icon: Clock, label: "Asistencia", href: "/dashboard/attendance" },
      { icon: HandCoins, label: "Préstamos", href: "/dashboard/hr/loans" },
      { icon: BarChart2, label: "Reportes RH", href: "/dashboard/hr/reports" },
    ],
  },
  {
    title: "Finanzas",
    items: [
      { icon: DollarSign, label: "Contabilidad", href: "/dashboard/finance" },
      { icon: Coins, label: "Tasas Cambio", href: "/dashboard/finance/exchange-rates" },
      { icon: Wallet, label: "Pagos Prov.", href: "/dashboard/supplier-payments" },
      { icon: CreditCard, label: "Cobros", href: "/dashboard/payments" },
      { icon: Building2, label: "Bancos", href: "/dashboard/finance/bank-accounts" },
    ],
  },
  {
    title: "Sistema",
    items: [
      { icon: Settings, label: "Configuración", href: "/dashboard/settings" },
      { icon: Users, label: "Usuarios", href: "/dashboard/admin/users" },
    ],
  },
]

export function Sidebar() {
  const pathname = usePathname()
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [openSections, setOpenSections] = useState<string[]>(menuSections.map((s) => s.title))

  const toggleSection = (title: string) => {
    if (isCollapsed) return
    setOpenSections((prev) => (prev.includes(title) ? prev.filter((s) => s !== title) : [...prev, title]))
  }

  return (
    <TooltipProvider delayDuration={0}>
      <aside
        className={cn(
          "relative flex flex-col h-screen sticky top-0 z-40 border-r bg-sidebar text-sidebar-foreground transition-all duration-300 ease-out",
          isCollapsed ? "w-[70px]" : "w-64",
        )}
      >
        {/* Logo */}
        <div className="flex h-16 items-center justify-between px-4 border-b border-sidebar-border">
          {!isCollapsed && (
            <Link href="/dashboard" className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
                <span className="text-white font-bold text-lg">K</span>
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-base tracking-tight">Kyros</span>
                <span className="text-[10px] text-sidebar-foreground/60 -mt-0.5">Enterprise ERP</span>
              </div>
            </Link>
          )}
          {isCollapsed && (
            <Link href="/dashboard" className="w-full flex justify-center">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
                <span className="text-white font-bold text-lg">K</span>
              </div>
            </Link>
          )}
        </div>

        {/* Collapse Button */}
        <Button
          variant="ghost"
          size="icon"
          className={cn(
            "absolute -right-3 top-20 h-6 w-6 rounded-full border bg-background shadow-md hover:bg-accent z-50",
            "text-muted-foreground hover:text-foreground",
          )}
          onClick={() => setIsCollapsed(!isCollapsed)}
        >
          {isCollapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
        </Button>

        {/* Navigation */}
        <ScrollArea className="flex-1 py-4">
          <nav className="space-y-1 px-3">
            {menuSections.map((section) => {
              const isOpen = openSections.includes(section.title) || isCollapsed
              const isSectionActive = section.items.some(
                (item) => pathname === item.href || pathname.startsWith(item.href + "/"),
              )

              if (isCollapsed) {
                return (
                  <div key={section.title} className="py-2 border-b border-sidebar-border/50 last:border-0">
                    {section.items.map((item) => {
                      const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
                      const Icon = item.icon
                      return (
                        <Tooltip key={item.href}>
                          <TooltipTrigger asChild>
                            <Link
                              href={item.href}
                              className={cn(
                                "flex items-center justify-center h-10 w-10 mx-auto my-1 rounded-lg transition-all duration-200",
                                isActive
                                  ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-md"
                                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                              )}
                            >
                              <Icon className="h-5 w-5" />
                            </Link>
                          </TooltipTrigger>
                          <TooltipContent side="right" className="ml-2">
                            {item.label}
                          </TooltipContent>
                        </Tooltip>
                      )
                    })}
                  </div>
                )
              }

              return (
                <div key={section.title} className="mb-2">
                  <button
                    onClick={() => toggleSection(section.title)}
                    className={cn(
                      "flex w-full items-center justify-between px-3 py-2 text-xs font-semibold uppercase tracking-wider rounded-md transition-colors",
                      isSectionActive
                        ? "text-sidebar-primary"
                        : "text-sidebar-foreground/50 hover:text-sidebar-foreground/80",
                    )}
                  >
                    <span>{section.title}</span>
                    {isOpen ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
                  </button>

                  {isOpen && (
                    <div className="mt-1 space-y-0.5">
                      {section.items.map((item) => {
                        const Icon = item.icon
                        const isActive = pathname === item.href || pathname.startsWith(item.href + "/")

                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                              "flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200",
                              isActive
                                ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm"
                                : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground",
                            )}
                          >
                            <Icon className="h-4 w-4 flex-shrink-0" />
                            <span className="truncate">{item.label}</span>
                          </Link>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            })}
          </nav>
        </ScrollArea>

        {/* User Section */}
        <div className="p-3 border-t border-sidebar-border">
          {!isCollapsed ? (
            <div className="flex items-center gap-3 px-2 py-2 rounded-lg bg-sidebar-accent/30">
              <div className="h-9 w-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-xs font-bold text-white shadow-lg">
                SA
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">Super Admin</p>
                <p className="text-xs text-sidebar-foreground/60 truncate">admin@kyros.com</p>
              </div>
            </div>
          ) : (
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex justify-center">
                  <div className="h-9 w-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-xs font-bold text-white cursor-pointer">
                    SA
                  </div>
                </div>
              </TooltipTrigger>
              <TooltipContent side="right">Super Admin</TooltipContent>
            </Tooltip>
          )}
        </div>
      </aside>
    </TooltipProvider>
  )
}
