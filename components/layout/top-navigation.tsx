"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState, useRef, useEffect } from "react"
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
  CheckCircle2,
  BookOpen,
  Ticket,
  Plane,
  FileCheck,
  Shield,
  FileSignature,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useLanguage } from "@/lib/contexts/language-context"

type MenuItem = {
  icon: any
  labelKey: string
  href: string
}

type MenuSection = {
  titleKey: string
  items: MenuItem[]
}

const menuSections: MenuSection[] = [
  {
    titleKey: "management",
    items: [
      { icon: LayoutDashboard, labelKey: "dashboard", href: "/dashboard" },
      { icon: BarChart3, labelKey: "reports", href: "/dashboard/reports" },
      { icon: CheckCircle2, labelKey: "approvals", href: "/dashboard/approvals" },
      { icon: Shield, labelKey: "audit", href: "/dashboard/audit" },
    ],
  },
  {
    titleKey: "commercial",
    items: [
      { icon: Users, labelKey: "customers", href: "/dashboard/customers" },
      { icon: PieChart, labelKey: "pipeline", href: "/dashboard/crm/pipeline" },
      { icon: Megaphone, labelKey: "campaigns", href: "/dashboard/crm/campaigns" },
      { icon: Receipt, labelKey: "quotes", href: "/dashboard/quotes" },
      { icon: ShoppingCart, labelKey: "sales", href: "/dashboard/sales" },
      { icon: Undo2, labelKey: "returns", href: "/dashboard/returns" },
      { icon: Ticket, labelKey: "helpdesk", href: "/dashboard/helpdesk" },
    ],
  },
  {
    titleKey: "logistics",
    items: [
      { icon: Package, labelKey: "products", href: "/dashboard/products" },
      { icon: Warehouse, labelKey: "inventory", href: "/dashboard/inventory" },
      { icon: ArrowLeftRight, labelKey: "transfers", href: "/dashboard/inventory/transfers" },
      { icon: TrendingUp, labelKey: "valuation", href: "/dashboard/inventory/valuation" },
      { icon: ShoppingBag, labelKey: "purchases", href: "/dashboard/purchases" },
    ],
  },
  {
    titleKey: "hr",
    items: [
      { icon: UserCheck, labelKey: "employees", href: "/dashboard/hr" },
      { icon: FileSignature, labelKey: "contracts", href: "/dashboard/hr/contracts" },
      { icon: FileText, labelKey: "payroll", href: "/dashboard/hr/payroll/periods" },
      { icon: Clock, labelKey: "attendance", href: "/dashboard/attendance" },
      { icon: Plane, labelKey: "time_off", href: "/dashboard/hr/time-off" },
      { icon: HandCoins, labelKey: "loans", href: "/dashboard/hr/loans" },
      { icon: BarChart2, labelKey: "hr_reports", href: "/dashboard/hr/reports" },
    ],
  },
  {
    titleKey: "finance",
    items: [
      { icon: BookOpen, labelKey: "accounting", href: "/dashboard/finance/accounting" },
      { icon: DollarSign, labelKey: "finance_dashboard", href: "/dashboard/finance" },
      { icon: FileCheck, labelKey: "reconciliation", href: "/dashboard/finance/reconciliation" },
      { icon: Coins, labelKey: "exchange_rates", href: "/dashboard/finance/exchange-rates" },
      { icon: Wallet, labelKey: "supplier_payments", href: "/dashboard/supplier-payments" },
      { icon: CreditCard, labelKey: "payments", href: "/dashboard/payments" },
      { icon: Building2, labelKey: "banks", href: "/dashboard/finance/bank-accounts" },
    ],
  },
  {
    titleKey: "system",
    items: [
      { icon: Settings, labelKey: "settings", href: "/dashboard/settings" },
      { icon: Users, labelKey: "users", href: "/dashboard/admin/users" },
    ],
  },
]

function DropdownMenu({ section, isActive }: { section: MenuSection; isActive: boolean }) {
  const [isOpen, setIsOpen] = useState(false)
  const pathname = usePathname()
  const { t } = useLanguage()
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const sectionTitle = t.sections[section.titleKey as keyof typeof t.sections] || section.titleKey

  return (
    <div ref={dropdownRef} className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200",
          isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-accent hover:text-foreground",
        )}
      >
        <span>{sectionTitle}</span>
        <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", isOpen && "rotate-180")} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-1 w-56 rounded-xl border bg-popover/95 backdrop-blur-xl p-2 shadow-xl z-50 animate-in fade-in-0 zoom-in-95">
          {section.items.map((item) => {
            const Icon = item.icon
            const isItemActive = pathname === item.href || pathname.startsWith(item.href + "/")
            const itemLabel = t.nav[item.labelKey as keyof typeof t.nav] || item.labelKey

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 text-sm rounded-lg transition-all duration-200",
                  isItemActive
                    ? "bg-primary text-primary-foreground font-medium"
                    : "text-foreground/80 hover:bg-accent hover:text-foreground",
                )}
              >
                <Icon className="h-4 w-4 flex-shrink-0" />
                <span>{itemLabel}</span>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}

export function TopNavigation() {
  const pathname = usePathname()

  return (
    <nav className="flex items-center gap-1">
      {menuSections.map((section) => {
        const isSectionActive = section.items.some(
          (item) => pathname === item.href || pathname.startsWith(item.href + "/"),
        )
        return <DropdownMenu key={section.titleKey} section={section} isActive={isSectionActive} />
      })}
    </nav>
  )
}
