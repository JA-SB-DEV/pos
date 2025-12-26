/**
 * Script de Node.js para confirmar el email del administrador
 *
 * REQUISITOS:
 * 1. Tener instalado Node.js
 * 2. Tener el Service Role Key de Supabase
 *
 * USO:
 * 1. Instalar dependencias: npm install @supabase/supabase-js
 * 2. Configurar la variable SUPABASE_SERVICE_ROLE_KEY
 * 3. Ejecutar: node scripts/confirm-email-admin.ts
 */

import { createClient } from "@supabase/supabase-js"

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "TU_SUPABASE_URL"
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "TU_SERVICE_ROLE_KEY"

const USER_ID = "8acf30e0-c543-4b4c-9872-3a77d0863b18"

async function confirmAdminEmail() {
  console.log("🔧 Iniciando confirmación de email...")

  // Crear cliente de Supabase con Service Role Key
  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })

  try {
    // Confirmar email usando Admin API
    const { data, error } = await supabase.auth.admin.updateUserById(USER_ID, {
      email_confirm: true,
    })

    if (error) {
      console.error("❌ Error al confirmar email:", error)
      return
    }

    console.log("✅ Email confirmado exitosamente!")
    console.log("👤 Usuario:", data.user.email)
    console.log("📧 Email confirmado:", data.user.email_confirmed_at)

    console.log("\n📝 Ahora ejecuta el script SQL: scripts/103_setup_super_admin_with_uid.sql")
  } catch (err) {
    console.error("❌ Error inesperado:", err)
  }
}

// Ejecutar
confirmAdminEmail()
