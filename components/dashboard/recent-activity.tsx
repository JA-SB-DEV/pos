import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowUpRight, ArrowDownRight, FileText } from "lucide-react"

interface RecentActivityProps {
  recentInvoices: Array<{
    invoice_number: string
    total_amount: number
    invoice_date: string
    customers: { contact_name: string; company_name: string } | null
  }>
  recentPayments: Array<{
    payment_number: string
    amount: number
    payment_date: string
    sales_invoices: { invoice_number: string } | null
  }>
  recentExpenses: Array<{
    expense_number: string
    amount: number
    payment_date: string
    description: string
  }>
}

export function RecentActivity({ recentInvoices, recentPayments, recentExpenses }: RecentActivityProps) {
  const activities = [
    ...recentInvoices.map((inv) => ({
      type: "invoice" as const,
      id: inv.invoice_number,
      description: `Factura ${inv.invoice_number} - ${inv.customers?.company_name || inv.customers?.contact_name || "Cliente"}`,
      amount: inv.total_amount,
      date: inv.invoice_date,
      icon: FileText,
    })),
    ...recentPayments.map((pay) => ({
      type: "payment" as const,
      id: pay.payment_number,
      description: `Pago ${pay.payment_number} - ${pay.sales_invoices?.invoice_number || "Factura"}`,
      amount: pay.amount,
      date: pay.payment_date,
      icon: ArrowUpRight,
    })),
    ...recentExpenses.map((exp) => ({
      type: "expense" as const,
      id: exp.expense_number,
      description: `Gasto ${exp.expense_number} - ${exp.description}`,
      amount: exp.amount,
      date: exp.payment_date,
      icon: ArrowDownRight,
    })),
  ]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 10)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Actividad Reciente</CardTitle>
        <CardDescription>Las últimas transacciones del sistema</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.map((activity, index) => {
            const Icon = activity.icon
            return (
              <div key={`${activity.type}-${activity.id}-${index}`} className="flex items-center gap-4">
                <div
                  className={`rounded-full p-2 ${
                    activity.type === "invoice"
                      ? "bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-400"
                      : activity.type === "payment"
                        ? "bg-green-100 text-green-600 dark:bg-green-900 dark:text-green-400"
                        : "bg-red-100 text-red-600 dark:bg-red-900 dark:text-red-400"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="flex-1 space-y-1">
                  <p className="text-sm font-medium leading-none">{activity.description}</p>
                  <p className="text-sm text-muted-foreground">
                    {new Date(activity.date).toLocaleDateString("es-CO", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <div className="text-right">
                  <Badge
                    variant={activity.type === "expense" ? "destructive" : "default"}
                    className={
                      activity.type === "payment"
                        ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                        : ""
                    }
                  >
                    {activity.type === "expense" ? "-" : "+"}$
                    {activity.amount.toLocaleString("es-CO", {
                      minimumFractionDigits: 0,
                      maximumFractionDigits: 0,
                    })}
                  </Badge>
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
