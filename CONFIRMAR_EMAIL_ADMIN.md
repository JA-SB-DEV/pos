# Cómo Confirmar el Email del Administrador

Tu usuario administrador (`admin@kyros.com`) ha sido creado exitosamente con UID: `8acf30e0-c543-4b4c-9872-3a77d0863b18`

Sin embargo, el email no está confirmado. Aquí tienes 3 opciones para solucionarlo:

---

## ✅ OPCIÓN 1: Desde el Dashboard de Supabase (RECOMENDADO)

Esta es la forma más segura y recomendada:

1. Ve al dashboard de Supabase:
   \`\`\`
   https://supabase.com/dashboard/project/grhneyrvucooetfubjnt/auth/users
   \`\`\`

2. Busca el usuario `admin@kyros.com` en la lista

3. Haz clic en los **tres puntos (...)** al lado del usuario

4. Selecciona **"Confirm email"**

5. ¡Listo! Ahora puedes iniciar sesión

---

## 🔧 OPCIÓN 2: Deshabilitar Confirmación de Email (Solo Desarrollo)

Si estás en un entorno de desarrollo y quieres desactivar la confirmación de email:

1. Ve a la configuración de Auth:
   \`\`\`
   https://supabase.com/dashboard/project/grhneyrvucooetfubjnt/auth/settings
   \`\`\`

2. Busca la sección **"Email confirmation"**

3. **Desactiva** "Enable email confirmation"

4. Ahora todos los usuarios podrán iniciar sesión sin confirmar su email

**⚠️ ADVERTENCIA**: No hagas esto en producción, ya que cualquiera podría registrarse con cualquier email.

---

## 🛠️ OPCIÓN 3: SQL Directo (Avanzado)

Si tienes acceso al SQL Editor del dashboard de Supabase:

1. Ve al SQL Editor:
   \`\`\`
   https://supabase.com/dashboard/project/grhneyrvucooetfubjnt/sql/new
   \`\`\`

2. Ejecuta este comando:
   \`\`\`sql
   UPDATE auth.users 
   SET email_confirmed_at = NOW(), 
       confirmed_at = NOW()
   WHERE email = 'admin@kyros.com';
   \`\`\`

3. Debería retornar: `UPDATE 1`

---

## 📋 Verificar que Todo Está Configurado

Después de confirmar el email, ejecuta el script `104_confirm_admin_email.sql` para verificar:

- ✅ Perfil creado correctamente
- ✅ Todos los permisos asignados (debería mostrar ~14 módulos)
- ✅ Empleado asociado con código ADMIN-0001
- ✅ Acceso al portal de empleados habilitado

---

## 🔐 Credenciales de Acceso

\`\`\`
Email: admin@kyros.com
Password: admin123
UID: 8acf30e0-c543-4b4c-9872-3a77d0863b18
\`\`\`

---

## ❓ ¿Problemas?

Si después de confirmar el email sigues sin poder acceder:

1. Cierra todas las pestañas del navegador
2. Borra el caché y cookies
3. Abre una ventana de incógnito
4. Intenta iniciar sesión nuevamente

Si el problema persiste, avísame y revisaremos los logs.
