// Script Node.js para crear Super Administrador automáticamente
// Ejecutar con: node scripts/create-super-admin.ts

import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY! // Necesitas la Service Role Key

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})

async function createSuperAdmin() {
  console.log("🚀 Creando Super Administrador...")

  try {
    // 1. Crear usuario en auth.users
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: "admin@kyros.com",
      password: "admin123",
      email_confirm: true,
      user_metadata: {
        full_name: "Super Administrador",
      },
    })

    if (authError) {
      console.error("❌ Error al crear usuario:", authError.message)
      return
    }

    const userId = authData.user.id
    console.log("✅ Usuario creado:", userId)

    // 2. Crear perfil
    const { error: profileError } = await supabase.from("profiles").insert({
      id: userId,
      email: "admin@kyros.com",
      full_name: "Super Administrador",
      role: "admin",
      department: "Administración",
      phone: "+57 300 000 0000",
    })

    if (profileError) {
      console.error("❌ Error al crear perfil:", profileError.message)
      return
    }
    console.log("✅ Perfil creado")

    // 3. Obtener todos los permisos
    const { data: permissions, error: permError } = await supabase.from("permissions").select("id")

    if (permError) {
      console.error("❌ Error al obtener permisos:", permError.message)
      return
    }

    // 4. Asignar todos los permisos
    const userPermissions = permissions.map((p) => ({
      user_id: userId,
      permission_id: p.id,
      granted_at: new Date().toISOString(),
      granted_by: userId,
      is_active: true,
    }))

    const { error: permissionsError } = await supabase.from("user_permissions").insert(userPermissions)

    if (permissionsError) {
      console.error("❌ Error al asignar permisos:", permissionsError.message)
      return
    }
    console.log(`✅ ${permissions.length} permisos asignados`)

    // 5. Crear empleado
    const { error: empError } = await supabase.from("employees").insert({
      id: userId,
      employee_code: "EMP-0001",
      first_name: "Super",
      last_name: "Administrador",
      email: "admin@kyros.com",
      phone: "+57 300 000 0000",
      position: "Administrador del Sistema",
      department: "Administración",
      hire_date: new Date().toISOString().split("T")[0],
      status: "active",
      salary: 0,
      salary_type: "monthly",
      employment_type: "full_time",
      contract_type: "indefinite",
      created_by: userId,
    })

    if (empError) {
      console.error("❌ Error al crear empleado:", empError.message)
      return
    }
    console.log("✅ Empleado creado")

    console.log("\n=========================================")
    console.log("🎉 SUPER ADMINISTRADOR CREADO EXITOSAMENTE")
    console.log("=========================================")
    console.log("📧 Email: admin@kyros.com")
    console.log("🔑 Contraseña: admin123")
    console.log("🆔 User ID:", userId)
    console.log("✅ Permisos totales:", permissions.length)
    console.log("=========================================")
    console.log("⚠️  IMPORTANTE: Cambia la contraseña después del primer login")
    console.log("=========================================\n")
  } catch (error) {
    console.error("❌ Error inesperado:", error)
  }
}

createSuperAdmin()
