"use server"

import { createServerClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function approveReturn(returnId: string) {
  const supabase = await createServerClient()

  const { data: creditNote, error: fetchError } = await supabase
    .from("credit_notes")
    .select("*, invoice:sales_invoices(*)")
    .eq("id", returnId)
    .single()

  if (fetchError) {
    console.error("[v0] Error fetching credit note:", fetchError)
    return { success: false, error: "No se pudo cargar la devolución" }
  }

  const { error: updateError } = await supabase
    .from("credit_notes")
    .update({
      status: "approved",
      applied_to_invoice: true,
      applied_date: new Date().toISOString(),
    })
    .eq("id", returnId)

  if (updateError) {
    console.error("[v0] Error approving return:", updateError)
    return { success: false, error: "No se pudo aprobar la devolución" }
  }

  if (creditNote.invoice_id) {
    const newPaidAmount = (creditNote.invoice.paid_amount || 0) - creditNote.total_amount
    const newPaymentStatus = newPaidAmount <= 0 ? "pending" : "partial"

    await supabase
      .from("sales_invoices")
      .update({
        paid_amount: newPaidAmount,
        payment_status: newPaymentStatus,
      })
      .eq("id", creditNote.invoice_id)
  }

  revalidatePath("/dashboard/returns")
  return { success: true }
}

export async function rejectReturn(returnId: string, reason?: string) {
  const supabase = await createServerClient()

  const { error } = await supabase
    .from("credit_notes")
    .update({
      status: "rejected",
      notes: reason || "Devolución rechazada",
    })
    .eq("id", returnId)

  if (error) {
    console.error("[v0] Error rejecting return:", error)
    return { success: false, error: "No se pudo rechazar la devolución" }
  }

  revalidatePath("/dashboard/returns")
  return { success: true }
}

export async function bulkApproveReturns(returnIds: string[]) {
  const supabase = await createServerClient()

  const { error } = await supabase
    .from("credit_notes")
    .update({
      status: "approved",
      applied_to_invoice: true,
      applied_date: new Date().toISOString(),
    })
    .in("id", returnIds)

  if (error) {
    console.error("[v0] Error bulk approving returns:", error)
    return { success: false, error: "No se pudieron aprobar las devoluciones" }
  }

  revalidatePath("/dashboard/returns")
  return { success: true }
}

export async function bulkRejectReturns(returnIds: string[]) {
  const supabase = await createServerClient()

  const { error } = await supabase
    .from("credit_notes")
    .update({
      status: "rejected",
    })
    .in("id", returnIds)

  if (error) {
    console.error("[v0] Error bulk rejecting returns:", error)
    return { success: false, error: "No se pudieron rechazar las devoluciones" }
  }

  revalidatePath("/dashboard/returns")
  return { success: true }
}
