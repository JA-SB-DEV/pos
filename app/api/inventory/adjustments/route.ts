import { createServerClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  const supabase = await createServerClient()
  const body = await request.json()

  const { product_id, quantity_change, reason, adjustment_type } = body

  // Registrar ajuste
  const { data: adjustment, error: adjError } = await supabase
    .from("inventory_adjustments")
    .insert({
      product_id,
      quantity_change,
      reason,
      adjustment_type,
    })
    .select()
    .single()

  if (adjError) {
    return NextResponse.json({ error: adjError.message }, { status: 500 })
  }

  // Actualizar stock del producto
  const { error: updateError } = await supabase.rpc("update_product_stock", {
    p_product_id: product_id,
    p_quantity_change: quantity_change,
  })

  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 500 })
  }

  return NextResponse.json(adjustment)
}
