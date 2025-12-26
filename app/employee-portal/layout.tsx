import type React from "react"
import { CurrencyProvider } from "@/lib/contexts/currency-context"

export default function EmployeePortalLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <CurrencyProvider>{children}</CurrencyProvider>
}
