import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

export async function POST(request: NextRequest) {
  try {
    const { user_id, permissions } = await request.json()

    if (!user_id || !Array.isArray(permissions)) {
      return NextResponse.json({ error: "Invalid parameters" }, { status: 400 })
    }

    const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    })

    // Delete existing permissions
    const { error: deleteError } = await supabase.from("user_permissions").delete().eq("user_id", user_id)

    if (deleteError) throw deleteError

    // Insert new permissions
    if (permissions.length > 0) {
      const { error: insertError } = await supabase.from("user_permissions").insert(permissions)

      if (insertError) throw insertError
    }

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error("[v0] Error updating permissions:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
