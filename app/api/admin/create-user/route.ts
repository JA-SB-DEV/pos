import { createClient } from "@supabase/supabase-js"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email, password, full_name, phone, department } = body

    if (!email || !password || !full_name) {
      return NextResponse.json({ error: "Faltan campos requeridos" }, { status: 400 })
    }

    // Crear cliente con Service Role Key para acceso admin
    const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    })

    const { data: existingProfile } = await supabase.from("profiles").select("id").eq("email", email).maybeSingle()

    if (existingProfile) {
      return NextResponse.json({ error: "Ya existe un usuario con este email" }, { status: 409 })
    }

    // Crear usuario en Auth
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        full_name,
        phone,
        department,
      },
    })

    if (authError) {
      if (authError.message.includes("email_exists") || authError.message.includes("already been registered")) {
        return NextResponse.json({ error: "Ya existe un usuario con este email" }, { status: 409 })
      }
      return NextResponse.json({ error: authError.message }, { status: 400 })
    }

    const { error: profileError } = await supabase.from("profiles").insert({
      id: authData.user.id,
      email,
      full_name,
      phone,
      department,
      role: "user", // Valor requerido por el constraint
    })

    if (profileError) {
      console.error("Error creating profile:", profileError)
      // Intentar eliminar el usuario de auth si falla el profile
      await supabase.auth.admin.deleteUser(authData.user.id)
      return NextResponse.json({ error: "Error al crear perfil: " + profileError.message }, { status: 500 })
    }

    const { error: employeeError } = await supabase.from("employees").insert({
      email,
      first_name: full_name.split(" ")[0],
      last_name: full_name.split(" ").slice(1).join(" ") || full_name.split(" ")[0],
      department,
      phone,
      position: department || "Empleado General",
      status: "active",
      employment_type: "full_time",
      contract_type: "indefinite",
      salary_type: "fixed",
      hire_date: new Date().toISOString().split("T")[0],
      contract_start_date: new Date().toISOString().split("T")[0],
      employee_code: `EMP-${Date.now()}`,
      qr_code: `QR-${authData.user.id.slice(0, 8).toUpperCase()}`,
      salary: 0,
    })

    if (employeeError) {
      console.error("Error creating employee:", employeeError)
      await supabase.auth.admin.deleteUser(authData.user.id)
      await supabase.from("profiles").delete().eq("id", authData.user.id)
      return NextResponse.json({ error: "Error al crear empleado: " + employeeError.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, user: authData.user })
  } catch (error: any) {
    console.error("Error in create-user:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
