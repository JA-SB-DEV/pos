import type React from "react"
import {
  Package,
  LayoutDashboard,
  Users,
  ShoppingCart,
  CreditCard,
  ShoppingBag,
  DollarSign,
  BarChart3,
  Building2,
  Settings,
} from "lucide-react"
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar"
import Link from "next/link"
import { UserMenu } from "./user-menu"

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <Sidebar className="border-r bg-white dark:bg-sidebar">
          <SidebarHeader className="border-b px-6 py-6">
            <Link href="/dashboard" className="flex items-center gap-3 transition-opacity hover:opacity-80">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
                <Package className="h-5 w-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-semibold tracking-tight text-foreground">Kyros ERP</span>
                <span className="text-xs font-medium text-muted-foreground">Sistema de Gestión</span>
              </div>
            </Link>
          </SidebarHeader>

          <SidebarContent className="px-3 py-6">
            <SidebarGroup>
              <SidebarGroupLabel className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Principal
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu className="space-y-1">
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      asChild
                      tooltip="Dashboard"
                      className="rounded-lg px-3 py-3 font-medium transition-all hover:bg-sidebar-accent"
                    >
                      <Link href="/dashboard" className="flex items-center gap-3">
                        <LayoutDashboard className="h-5 w-5 text-muted-foreground" />
                        <span>Dashboard</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>

                  <SidebarMenuItem>
                    <SidebarMenuButton
                      asChild
                      tooltip="Clientes"
                      className="rounded-lg px-3 py-3 font-medium transition-all hover:bg-sidebar-accent"
                    >
                      <Link href="/dashboard/customers" className="flex items-center gap-3">
                        <Users className="h-5 w-5 text-muted-foreground" />
                        <span>Clientes</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>

                  <SidebarMenuItem>
                    <SidebarMenuButton
                      asChild
                      tooltip="Productos"
                      className="rounded-lg px-3 py-3 font-medium transition-all hover:bg-sidebar-accent"
                    >
                      <Link href="/dashboard/products" className="flex items-center gap-3">
                        <Package className="h-5 w-5 text-muted-foreground" />
                        <span>Productos</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <SidebarGroup className="mt-8">
              <SidebarGroupLabel className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Operaciones
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu className="space-y-1">
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      asChild
                      tooltip="Ventas"
                      className="rounded-lg px-3 py-3 font-medium transition-all hover:bg-sidebar-accent"
                    >
                      <Link href="/dashboard/sales" className="flex items-center gap-3">
                        <ShoppingCart className="h-5 w-5 text-muted-foreground" />
                        <span>Ventas</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>

                  <SidebarMenuItem>
                    <SidebarMenuButton
                      asChild
                      tooltip="Pagos"
                      className="rounded-lg px-3 py-3 font-medium transition-all hover:bg-sidebar-accent"
                    >
                      <Link href="/dashboard/payments" className="flex items-center gap-3">
                        <CreditCard className="h-5 w-5 text-muted-foreground" />
                        <span>Pagos</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>

                  <SidebarMenuItem>
                    <SidebarMenuButton
                      asChild
                      tooltip="Compras"
                      className="rounded-lg px-3 py-3 font-medium transition-all hover:bg-sidebar-accent"
                    >
                      <Link href="/dashboard/purchases" className="flex items-center gap-3">
                        <ShoppingBag className="h-5 w-5 text-muted-foreground" />
                        <span>Compras</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <SidebarGroup className="mt-8">
              <SidebarGroupLabel className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Gestión
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu className="space-y-1">
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      asChild
                      tooltip="Finanzas"
                      className="rounded-lg px-3 py-3 font-medium transition-all hover:bg-sidebar-accent"
                    >
                      <Link href="/dashboard/finance" className="flex items-center gap-3">
                        <DollarSign className="h-5 w-5 text-muted-foreground" />
                        <span>Finanzas</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>

                  <SidebarMenuItem>
                    <SidebarMenuButton
                      asChild
                      tooltip="Reportes"
                      className="rounded-lg px-3 py-3 font-medium transition-all hover:bg-sidebar-accent"
                    >
                      <Link href="/dashboard/reports" className="flex items-center gap-3">
                        <BarChart3 className="h-5 w-5 text-muted-foreground" />
                        <span>Reportes</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>

                  <SidebarMenuItem>
                    <SidebarMenuButton
                      asChild
                      tooltip="Recursos Humanos"
                      className="rounded-lg px-3 py-3 font-medium transition-all hover:bg-sidebar-accent"
                    >
                      <Link href="/dashboard/hr" className="flex items-center gap-3">
                        <Building2 className="h-5 w-5 text-muted-foreground" />
                        <span>Recursos Humanos</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>

                  <SidebarMenuItem>
                    <SidebarMenuButton
                      asChild
                      tooltip="Configuración"
                      className="rounded-lg px-3 py-3 font-medium transition-all hover:bg-sidebar-accent"
                    >
                      <Link href="/dashboard/settings" className="flex items-center gap-3">
                        <Settings className="h-5 w-5 text-muted-foreground" />
                        <span>Configuración</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>

        <main className="flex-1 bg-slate-50 dark:bg-background">
          <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b bg-white px-6 dark:bg-background">
            <div>
              <h1 className="text-xl font-semibold">Sistema de Gestión Empresarial</h1>
            </div>
            <UserMenu />
          </header>
          <div className="p-6">{children}</div>
        </main>
      </div>
    </SidebarProvider>
  )
}
