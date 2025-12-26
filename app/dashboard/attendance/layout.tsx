"use client"

import type React from "react"
import { usePathname } from "next/navigation"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { Clock, ListChecks, History, Settings } from "lucide-react"

const attendanceNav = [
  {
    label: "Dashboard",
    href: "/dashboard/attendance",
    icon: Clock,
  },
  {
    label: "Registrar",
    href: "/dashboard/attendance/check-in",
    icon: ListChecks,
  },
  {
    label: "Historial",
    href: "/dashboard/attendance/records",
    icon: History,
  },
  {
    label: "Configuración",
    href: "/dashboard/attendance/settings",
    icon: Settings,
  },
]

export default function AttendanceLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 bg-white rounded-lg shadow-sm">
        <nav className="flex gap-1 p-2">
          {attendanceNav.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2 px-4 py-2.5 rounded-md text-sm font-medium transition-all",
                  isActive
                    ? "bg-blue-600 text-white shadow-md"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            )
          })}
        </nav>
      </div>

      {children}
    </div>
  )
}
