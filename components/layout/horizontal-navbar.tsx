"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Users,
  Package,
  ShoppingCart,
  CreditCard,
  DollarSign,
  Briefcase,
  Settings,
  BarChart3,
  Warehouse,
  ShoppingBag,
  Receipt,
  Wallet,
  Coins,
  HandCoins,
  TrendingUp,
  RotateCcw,
  Target,
  MessageSquare,
  Calendar,
  Bot,
} from "lucide-react"
import { cn } from "@/lib/utils"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu"

type MenuItem = {
  icon: any
  label: string
  href: string
}

type MenuGroup = {
  title: string
  items: MenuItem[]
}

const menuGroups: MenuGroup[] = [
  {
    title: "CRM",
    items: [
      { icon: Target, label: "Pipeline de Ventas", href: "/dashboard/crm/pipeline" },
      { icon: Users, label: "Clientes", href: "/dashboard/customers" },
      { icon: MessageSquare, label: "Interacciones", href: "/dashboard/crm/interactions" },
      { icon: Calendar, label: "Tareas", href: "/dashboard/crm/tasks" },
    ],
  },
  {
    title: "Ventas",
    items: [
      { icon: Users, label: "Clientes", href: "/dashboard/customers" },
      { icon: Receipt, label: "Cotizaciones", href: "/dashboard/quotes" },
      { icon: ShoppingCart, label: "Facturas", href: "/dashboard/sales" },
      { icon: CreditCard, label: "Cobros", href: "/dashboard/payments" },
      { icon: RotateCcw, label: "Devoluciones", href: "/dashboard/returns" },
    ],
  },
  {
    title: "Inventario",
    items: [
      { icon: Package, label: "Productos", href: "/dashboard/products" },
      { icon: Warehouse, label: "Movimientos", href: "/dashboard/inventory" },
      { icon: ShoppingBag, label: "Compras", href: "/dashboard/purchases" },
      { icon: Wallet, label: "Pagos Proveedores", href: "/dashboard/supplier-payments" },
    ],
  },
  {
    title: "Recursos Humanos",
    items: [
      { icon: Briefcase, label: "Empleados", href: "/dashboard/hr" },
      { icon: Receipt, label: "Nómina", href: "/dashboard/hr/payroll/periods" },
      { icon: HandCoins, label: "Préstamos", href: "/dashboard/hr/loans" },
      { icon: BarChart3, label: "Reportes RH", href: "/dashboard/hr/reports" },
    ],
  },
  {
    title: "Finanzas",
    items: [
      { icon: DollarSign, label: "Contabilidad", href: "/dashboard/finance" },
      { icon: TrendingUp, label: "Dashboard", href: "/dashboard/finance/dashboard" },
      { icon: CreditCard, label: "Cuentas Bancarias", href: "/dashboard/finance/bank-accounts" },
      { icon: BarChart3, label: "Presupuestos", href: "/dashboard/finance/budgets" },
      { icon: Briefcase, label: "Centros de Costos", href: "/dashboard/finance/cost-centers" },
      { icon: Coins, label: "Gestión de Créditos", href: "/dashboard/finance/credits" },
    ],
  },
  {
    title: "Administración",
    items: [
      { icon: Users, label: "Gestión de Usuarios", href: "/dashboard/admin/users" },
      { icon: Settings, label: "Configuración", href: "/dashboard/settings" },
    ],
  },
]

export function HorizontalNavbar() {
  const pathname = usePathname()

  return (
    <nav className="border-b bg-card">
      <div className="flex items-center px-6 h-14">
        <Link href="/dashboard" className="flex items-center gap-2 mr-6">
          <span className="text-xl font-bold text-primary">Kyros ERP</span>
        </Link>

        <NavigationMenu>
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuLink asChild>
                <Link
                  href="/dashboard"
                  className={cn(
                    "group inline-flex h-10 w-max items-center justify-center rounded-md bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground focus:outline-none disabled:pointer-events-none disabled:opacity-50",
                    pathname === "/dashboard" && "bg-accent text-accent-foreground",
                  )}
                >
                  <LayoutDashboard className="mr-2 h-4 w-4" />
                  Dashboard
                </Link>
              </NavigationMenuLink>
            </NavigationMenuItem>

            <NavigationMenuItem>
              <NavigationMenuLink asChild>
                <Link
                  href="/dashboard/chatbot"
                  className={cn(
                    "group inline-flex h-10 w-max items-center justify-center rounded-md bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground focus:outline-none disabled:pointer-events-none disabled:opacity-50",
                    pathname === "/dashboard/chatbot" && "bg-accent text-accent-foreground",
                  )}
                >
                  <Bot className="mr-2 h-4 w-4" />
                  Asistente IA
                </Link>
              </NavigationMenuLink>
            </NavigationMenuItem>

            {menuGroups.map((group) => (
              <NavigationMenuItem key={group.title}>
                <NavigationMenuTrigger className="h-10">{group.title}</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul className="grid w-[400px] gap-3 p-4 md:w-[500px] md:grid-cols-2">
                    {group.items.map((item) => {
                      const Icon = item.icon
                      const isActive = pathname === item.href || pathname.startsWith(item.href + "/")

                      return (
                        <li key={item.href}>
                          <NavigationMenuLink asChild>
                            <Link
                              href={item.href}
                              className={cn(
                                "block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground",
                                isActive && "bg-accent text-accent-foreground",
                              )}
                            >
                              <div className="flex items-center gap-2">
                                <Icon className="h-4 w-4" />
                                <div className="text-sm font-medium leading-none">{item.label}</div>
                              </div>
                            </Link>
                          </NavigationMenuLink>
                        </li>
                      )
                    })}
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>
            ))}
          </NavigationMenuList>
        </NavigationMenu>
      </div>
    </nav>
  )
}
