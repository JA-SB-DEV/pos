import { redirect } from 'next/navigation'
import { createServerClient } from "@/lib/supabase/server"
import { Card } from "@/components/ui/card"
import { Building2, FileText, MessageSquare, CreditCard, TrendingUp, Clock } from 'lucide-react'
import Link from "next/link"

export default async function CustomerPortalPage() {
  const supabase = await createServerClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect("/portal/login")
  }

  const { data: portalAccess } = await supabase
    .from("customer_portal_access")
    .select(`
      *,
      customer:customers(*)
    `)
    .eq("email", user.email)
    .single()

  if (!portalAccess) {
    redirect("/portal/login")
  }

  const customer = portalAccess.customer

  const { data: invoices } = await supabase
    .from("sales_invoices")
    .select("total_amount, payment_status, invoice_date")
    .eq("customer_id", customer.id)
    .order("invoice_date", { ascending: false })
    .limit(5)

  const { data: quotes } = await supabase
    .from("quotes")
    .select("*")
    .eq("customer_id", customer.id)
    .order("quote_date", { ascending: false })
    .limit(5)

  const { data: openTickets } = await supabase
    .from("customer_support_tickets")
    .select("*")
    .eq("customer_id", customer.id)
    .in("status", ["open", "in_progress"])

  // Calculate statistics
  const totalInvoices = invoices?.length || 0
  const pendingInvoices = invoices?.filter(inv => inv.payment_status === 'pending').length || 0
  const totalOwed = invoices
    ?.filter(inv => inv.payment_status === 'pending')
    .reduce((sum, inv) => sum + Number(inv.total_amount), 0) || 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-8 shadow-lg">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Bienvenido, {customer.contact_name}</h1>
              <p className="text-blue-100 mt-1">{customer.company_name}</p>
            </div>
            <Link
              href="/portal/logout"
              className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
            >
              Cerrar Sesión
            </Link>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="p-6 bg-white/80 backdrop-blur-sm border-blue-100 shadow-lg hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Facturas</p>
                <p className="text-3xl font-bold text-gray-900">{totalInvoices}</p>
              </div>
              <FileText className="h-12 w-12 text-blue-600" />
            </div>
          </Card>

          <Card className="p-6 bg-white/80 backdrop-blur-sm border-orange-100 shadow-lg hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Facturas Pendientes</p>
                <p className="text-3xl font-bold text-orange-600">{pendingInvoices}</p>
              </div>
              <Clock className="h-12 w-12 text-orange-600" />
            </div>
          </Card>

          <Card className="p-6 bg-white/80 backdrop-blur-sm border-red-100 shadow-lg hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Saldo Pendiente</p>
                <p className="text-3xl font-bold text-red-600">
                  ${totalOwed.toLocaleString('es-CO', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                </p>
              </div>
              <CreditCard className="h-12 w-12 text-red-600" />
            </div>
          </Card>

          <Card className="p-6 bg-white/80 backdrop-blur-sm border-green-100 shadow-lg hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Tickets Abiertos</p>
                <p className="text-3xl font-bold text-green-600">{openTickets?.length || 0}</p>
              </div>
              <MessageSquare className="h-12 w-12 text-green-600" />
            </div>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Link href="/portal/invoices">
            <Card className="p-8 bg-white/80 backdrop-blur-sm hover:shadow-xl transition-all cursor-pointer border-2 border-transparent hover:border-blue-300">
              <FileText className="h-12 w-12 text-blue-600 mb-4" />
              <h3 className="text-xl font-bold mb-2">Mis Facturas</h3>
              <p className="text-gray-600">Ver y descargar todas tus facturas</p>
            </Card>
          </Link>

          <Link href="/portal/quotes">
            <Card className="p-8 bg-white/80 backdrop-blur-sm hover:shadow-xl transition-all cursor-pointer border-2 border-transparent hover:border-indigo-300">
              <TrendingUp className="h-12 w-12 text-indigo-600 mb-4" />
              <h3 className="text-xl font-bold mb-2">Cotizaciones</h3>
              <p className="text-gray-600">Solicitar nuevas cotizaciones</p>
            </Card>
          </Link>

          <Link href="/portal/support">
            <Card className="p-8 bg-white/80 backdrop-blur-sm hover:shadow-xl transition-all cursor-pointer border-2 border-transparent hover:border-green-300">
              <MessageSquare className="h-12 w-12 text-green-600 mb-4" />
              <h3 className="text-xl font-bold mb-2">Soporte</h3>
              <p className="text-gray-600">Chat y tickets de soporte</p>
            </Card>
          </Link>

          <Link href="/portal/account">
            <Card className="p-8 bg-white/80 backdrop-blur-sm hover:shadow-xl transition-all cursor-pointer border-2 border-transparent hover:border-purple-300">
              <Building2 className="h-12 w-12 text-purple-600 mb-4" />
              <h3 className="text-xl font-bold mb-2">Mi Cuenta</h3>
              <p className="text-gray-600">Ver estado de cuenta detallado</p>
            </Card>
          </Link>

          <Link href="/portal/credits">
            <Card className="p-8 bg-white/80 backdrop-blur-sm hover:shadow-xl transition-all cursor-pointer border-2 border-transparent hover:border-orange-300">
              <CreditCard className="h-12 w-12 text-orange-600 mb-4" />
              <h3 className="text-xl font-bold mb-2">Mis Créditos</h3>
              <p className="text-gray-600">Ver acuerdos de crédito y cuotas</p>
            </Card>
          </Link>
        </div>
      </div>
    </div>
  )
}
