"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, Users, Package, DollarSign, Settings, Menu } from "lucide-react"
import { cn } from "@/lib/utils"
import { useLanguage } from "@/lib/contexts/language-context"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet"
import { ScrollArea } from "@/components/ui/scroll-area"

const quickLinks = [
  { icon: LayoutDashboard, labelKey: "dashboard", href: "/dashboard" },
  { icon: Users, labelKey: "customers", href: "/dashboard/customers" },
  { icon: Package, labelKey: "products", href: "/dashboard/products" },
  { icon: DollarSign, labelKey: "accounting", href: "/dashboard/finance" },
  { icon: Settings, labelKey: "settings", href: "/dashboard/settings" },
]

const allLinks = [
  {
    section: "management",
    items: [
      { labelKey: "dashboard", href: "/dashboard" },
      { labelKey: "reports", href: "/dashboard/reports" },
    ],
  },
  {
    section: "commercial",
    items: [
      { labelKey: "customers", href: "/dashboard/customers" },
      { labelKey: "opportunities", href: "/dashboard/crm/pipeline" },
      { labelKey: "campaigns", href: "/dashboard/crm/campaigns" },
      { labelKey: "quotes", href: "/dashboard/quotes" },
      { labelKey: "sales", href: "/dashboard/sales" },
      { labelKey: "returns", href: "/dashboard/returns" },
    ],
  },
  {
    section: "logistics",
    items: [
      { labelKey: "products", href: "/dashboard/products" },
      { labelKey: "inventory", href: "/dashboard/inventory" },
      { labelKey: "transfers", href: "/dashboard/inventory/transfers" },
      { labelKey: "purchases", href: "/dashboard/purchases" },
    ],
  },
  {
    section: "hr",
    items: [
      { labelKey: "employees", href: "/dashboard/hr" },
      { labelKey: "payroll", href: "/dashboard/hr/payroll/periods" },
      { labelKey: "attendance", href: "/dashboard/attendance" },
      { labelKey: "loans", href: "/dashboard/hr/loans" },
    ],
  },
  {
    section: "finance",
    items: [
      { labelKey: "accounting", href: "/dashboard/finance" },
      { labelKey: "exchange_rates", href: "/dashboard/finance/exchange-rates" },
      { labelKey: "supplier_payments", href: "/dashboard/supplier-payments" },
      { labelKey: "collections", href: "/dashboard/payments" },
      { labelKey: "banks", href: "/dashboard/finance/bank-accounts" },
    ],
  },
  {
    section: "system",
    items: [
      { labelKey: "settings", href: "/dashboard/settings" },
      { labelKey: "users", href: "/dashboard/admin/users" },
    ],
  },
]

export function MobileNavigation() {
  const pathname = usePathname()
  const { t } = useLanguage()
  const [open, setOpen] = useState(false)

  return (
    <>
      {/* Bottom Quick Nav - visible on mobile/tablet */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-background/95 backdrop-blur-lg border-t safe-area-bottom">
        <div className="flex items-center justify-around px-2 py-2">
          {quickLinks.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
            const label = t.nav[item.labelKey as keyof typeof t.nav] || item.labelKey

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-colors min-w-[60px]",
                  isActive ? "text-primary" : "text-muted-foreground",
                )}
              >
                <Icon className="h-5 w-5" />
                <span className="text-[10px] font-medium">{label}</span>
              </Link>
            )
          })}

          {/* Menu button for full navigation */}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="sm" className="flex flex-col items-center gap-1 px-3 py-2 h-auto">
                <Menu className="h-5 w-5" />
                <span className="text-[10px] font-medium">Menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="bottom" className="h-[80vh] rounded-t-3xl">
              <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
              <div className="w-12 h-1.5 bg-muted rounded-full mx-auto mb-6" />
              <ScrollArea className="h-full pb-20">
                <div className="space-y-6 px-2">
                  {allLinks.map((section) => {
                    const sectionTitle = t.sections[section.section as keyof typeof t.sections] || section.section
                    return (
                      <div key={section.section}>
                        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-2">
                          {sectionTitle}
                        </h3>
                        <div className="grid grid-cols-2 gap-2">
                          {section.items.map((item) => {
                            const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
                            const label = t.nav[item.labelKey as keyof typeof t.nav] || item.labelKey
                            return (
                              <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setOpen(false)}
                                className={cn(
                                  "px-4 py-3 rounded-xl text-sm font-medium transition-all",
                                  isActive
                                    ? "bg-primary text-primary-foreground"
                                    : "bg-muted/50 hover:bg-muted text-foreground",
                                )}
                              >
                                {label}
                              </Link>
                            )
                          })}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </ScrollArea>
            </SheetContent>
          </Sheet>
        </div>
      </nav>

      {/* Spacer for bottom nav */}
      <div className="lg:hidden h-20" />
    </>
  )
}
