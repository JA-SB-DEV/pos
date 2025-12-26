"use server"

import { createClient } from "@/lib/supabase/server"

export interface SearchResult {
  id: string
  type: "customer" | "product" | "sale" | "purchase" | "employee"
  title: string
  subtitle: string
  href: string
}

export async function globalSearch(query: string): Promise<SearchResult[]> {
  const supabase = await createClient()
  const results: SearchResult[] = []

  if (query.length < 2) return results

  const searchTerm = `%${query}%`

  try {
    const { data: customers, error: customersError } = await supabase
      .from("customers")
      .select("id, company_name, customer_code, email, contact_name")
      .or(
        `company_name.ilike.${searchTerm},customer_code.ilike.${searchTerm},email.ilike.${searchTerm},contact_name.ilike.${searchTerm}`,
      )
      .limit(10)

    if (!customersError && customers) {
      customers.forEach((c) => {
        results.push({
          id: c.id,
          type: "customer",
          title: c.company_name || c.contact_name || "Sin nombre",
          subtitle: `${c.customer_code} ${c.email ? `• ${c.email}` : ""}`,
          href: `/dashboard/customers/${c.id}`,
        })
      })
    }

    const { data: products, error: productsError } = await supabase
      .from("products")
      .select("id, name, product_code, sale_price")
      .or(`name.ilike.${searchTerm},product_code.ilike.${searchTerm}`)
      .limit(10)

    if (!productsError && products) {
      products.forEach((p) => {
        results.push({
          id: p.id,
          type: "product",
          title: p.name,
          subtitle: `${p.product_code} • ${new Intl.NumberFormat("es-CO", {
            style: "currency",
            currency: "COP",
            minimumFractionDigits: 0,
          }).format(p.sale_price)}`,
          href: `/dashboard/products?id=${p.id}`,
        })
      })
    }

    const { data: sales, error: salesError } = await supabase
      .from("sales_invoices")
      .select("id, invoice_number, total_amount, customers(company_name, contact_name)")
      .or(`invoice_number.ilike.${searchTerm}`)
      .limit(10)

    if (!salesError && sales) {
      sales.forEach((s: any) => {
        const customerName = s.customers?.company_name || s.customers?.contact_name || "Cliente desconocido"
        results.push({
          id: s.id,
          type: "sale",
          title: `Factura ${s.invoice_number}`,
          subtitle: `${customerName} • ${new Intl.NumberFormat("es-CO", {
            style: "currency",
            currency: "COP",
            minimumFractionDigits: 0,
          }).format(s.total_amount)}`,
          href: `/dashboard/sales/invoice/${s.id}`,
        })
      })
    }

    const { data: purchases, error: purchasesError } = await supabase
      .from("purchase_orders")
      .select("id, order_number, total_amount, suppliers(company_name)")
      .or(`order_number.ilike.${searchTerm}`)
      .limit(10)

    if (!purchasesError && purchases) {
      purchases.forEach((p: any) => {
        results.push({
          id: p.id,
          type: "purchase",
          title: `Orden ${p.order_number}`,
          subtitle: `${p.suppliers?.company_name || "Proveedor desconocido"} • ${new Intl.NumberFormat("es-CO", {
            style: "currency",
            currency: "COP",
            minimumFractionDigits: 0,
          }).format(p.total_amount)}`,
          href: `/dashboard/purchases/order/${p.id}`,
        })
      })
    }

    const { data: employees, error: employeesError } = await supabase
      .from("employees")
      .select("id, first_name, last_name, employee_code, position")
      .or(
        `first_name.ilike.${searchTerm},last_name.ilike.${searchTerm},employee_code.ilike.${searchTerm},position.ilike.${searchTerm}`,
      )
      .limit(10)

    if (!employeesError && employees) {
      employees.forEach((e) => {
        results.push({
          id: e.id,
          type: "employee",
          title: `${e.first_name} ${e.last_name}`,
          subtitle: `${e.employee_code} • ${e.position}`,
          href: `/dashboard/hr?id=${e.id}`,
        })
      })
    }
  } catch (error) {
    console.error("[v0] Error en búsqueda global:", error)
  }

  return results
}
