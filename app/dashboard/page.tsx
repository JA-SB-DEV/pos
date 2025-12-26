"use client"

import { DashboardStats } from "@/components/dashboard/dashboard-stats"
import { DashboardCharts } from "@/components/dashboard/dashboard-charts"
import { RecentActivity } from "@/components/dashboard/recent-activity"
import { TopProducts } from "@/components/dashboard/top-products"
import { AccountsAnalysis } from "@/components/dashboard/accounts-analysis"
import { DraggableDashboard } from "@/components/dashboard/draggable-dashboard"
import { createBrowserClient } from "@/lib/supabase/client"
import { ModuleHelpButton } from "@/components/ui/module-help-button"
import { useTranslation } from "@/hooks/use-translation"
import useSWR from "swr"
import { useEffect } from "react"

export default function DashboardPage() {
  const supabase = createBrowserClient()
  const { t } = useTranslation()

  const { data: stats, mutate: mutateStats } = useSWR(
    "dashboard-stats",
    async () => {
      const [{ count: customersCount }, { count: productsCount }, { count: pendingInvoices }, { data: payments }] =
        await Promise.all([
          supabase.from("customers").select("*", { count: "exact", head: true }),
          supabase.from("products").select("*", { count: "exact", head: true }),
          supabase
            .from("sales_invoices")
            .select("*", { count: "exact", head: true })
            .in("payment_status", ["pending", "partial"]),
          supabase.from("payments").select("amount"),
        ])

      const totalIncome = payments?.reduce((sum, payment) => sum + (payment.amount || 0), 0) || 0

      return {
        totalIncome,
        customersCount: customersCount || 0,
        productsCount: productsCount || 0,
        pendingInvoices: pendingInvoices || 0,
      }
    },
    { refreshInterval: 30000 },
  )

  const { data: chartsData, mutate: mutateCharts } = useSWR(
    "dashboard-charts",
    async () => {
      const [{ data: invoices }, { data: expenses }] = await Promise.all([
        supabase
          .from("sales_invoices")
          .select("total_amount, invoice_date")
          .gte("invoice_date", new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString().split("T")[0])
          .order("invoice_date", { ascending: true }),
        supabase
          .from("expenses")
          .select("amount, payment_date")
          .gte("payment_date", new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString().split("T")[0])
          .order("payment_date", { ascending: true }),
      ])

      return { invoices: invoices || [], expenses: expenses || [] }
    },
    { refreshInterval: 60000 },
  )

  const { data: activityData, mutate: mutateActivity } = useSWR(
    "dashboard-activity",
    async () => {
      const [{ data: recentInvoices }, { data: recentPayments }, { data: recentExpenses }] = await Promise.all([
        supabase
          .from("sales_invoices")
          .select("invoice_number, total_amount, invoice_date, customers(contact_name, company_name)")
          .order("created_at", { ascending: false })
          .limit(5),
        supabase
          .from("payments")
          .select("payment_number, amount, payment_date, sales_invoices(invoice_number)")
          .order("created_at", { ascending: false })
          .limit(5),
        supabase
          .from("expenses")
          .select("expense_number, amount, payment_date, description")
          .order("created_at", { ascending: false })
          .limit(5),
      ])

      return {
        recentInvoices: recentInvoices || [],
        recentPayments: recentPayments || [],
        recentExpenses: recentExpenses || [],
      }
    },
    { refreshInterval: 30000 },
  )

  const { data: productsData } = useSWR(
    "dashboard-products",
    async () => {
      const { data: topProducts } = await supabase
        .from("sales_invoice_items")
        .select("quantity, product_id, products(name, product_code, sale_price, image_url)")
        .gte("created_at", new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())
        .limit(100)

      return { items: topProducts || [] }
    },
    { refreshInterval: 60000 },
  )

  const { data: accountsData } = useSWR(
    "dashboard-accounts",
    async () => {
      const [{ data: accountsReceivable }, { data: accountsPayable }] = await Promise.all([
        supabase
          .from("sales_invoices")
          .select("invoice_number, total_amount, paid_amount, due_date, customers(company_name, contact_name)")
          .in("payment_status", ["pending", "partial"])
          .order("due_date", { ascending: true })
          .limit(10),
        supabase
          .from("purchase_orders")
          .select("order_number, total_amount, paid_amount, expected_date, suppliers(company_name)")
          .in("payment_status", ["pending", "partial"])
          .order("expected_date", { ascending: true })
          .limit(10),
      ])

      return {
        receivable: accountsReceivable || [],
        payable: accountsPayable || [],
      }
    },
    { refreshInterval: 60000 },
  )

  useEffect(() => {
    const channels = [
      supabase
        .channel("dashboard-invoices")
        .on("postgres_changes", { event: "*", schema: "public", table: "sales_invoices" }, () => {
          mutateStats()
          mutateCharts()
          mutateActivity()
        }),
      supabase
        .channel("dashboard-payments")
        .on("postgres_changes", { event: "*", schema: "public", table: "payments" }, () => {
          mutateStats()
          mutateActivity()
        }),
      supabase
        .channel("dashboard-expenses")
        .on("postgres_changes", { event: "*", schema: "public", table: "expenses" }, () => {
          mutateCharts()
          mutateActivity()
        }),
    ]

    channels.forEach((channel) => channel.subscribe())

    return () => {
      channels.forEach((channel) => supabase.removeChannel(channel))
    }
  }, [supabase, mutateStats, mutateCharts, mutateActivity])

  return (
    <div className="space-y-8 p-8">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <h1 className="text-4xl font-semibold tracking-tight">{t.nav.dashboard}</h1>
          <p className="text-base text-muted-foreground">
            {t.dashboard.welcome}, {t.app_name}
          </p>
        </div>
        <ModuleHelpButton moduleKey="dashboard" />
      </div>

      <DraggableDashboard>
        {stats && (
          <DashboardStats
            totalIncome={stats.totalIncome}
            customersCount={stats.customersCount}
            productsCount={stats.productsCount}
            pendingInvoices={stats.pendingInvoices}
          />
        )}

        {chartsData && <DashboardCharts invoices={chartsData.invoices} expenses={chartsData.expenses} />}

        {productsData && <TopProducts items={productsData.items} />}

        {accountsData && <AccountsAnalysis receivable={accountsData.receivable} payable={accountsData.payable} />}

        {activityData && (
          <RecentActivity
            recentInvoices={activityData.recentInvoices}
            recentPayments={activityData.recentPayments}
            recentExpenses={activityData.recentExpenses}
          />
        )}
      </DraggableDashboard>
    </div>
  )
}
