import { createServerClient } from "@/lib/supabase/server"
import { CustomersPageClient } from "@/components/customers/customers-page-client"

export default async function CustomersPage() {
  const supabase = await createServerClient()

  const { data: customers, error } = await supabase
    .from("customers")
    .select("*")
    .order("created_at", { ascending: false })

  if (error) {
    console.error("[v0] Error loading customers:", error)
  }

  return <CustomersPageClient customers={customers || []} />
}
