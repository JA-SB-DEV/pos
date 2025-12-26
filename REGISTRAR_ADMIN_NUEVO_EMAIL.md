# Registrar Super Administrador con Nuevo Email

## Email: juanandressalcedo909@gmail.com

---

## PASOS A SEGUIR:

### 1️⃣ ELIMINAR el usuario antiguo en Supabase (Recomendado)

1. Ve al Dashboard de Supabase: https://supabase.com/dashboard
2. Selecciona tu proyecto
3. En el menú izquierdo, ve a **Authentication** → **Users**
4. Busca el usuario con email `admin@kyros.com`
5. Haz clic en los 3 puntos (⋮) y selecciona **Delete user**
6. Confirma la eliminación

---

### 2️⃣ REGISTRARTE con el nuevo email

Tienes 2 opciones:

#### **Opción A: Registrarse desde la aplicación** (MÁS FÁCIL ✅)

1. Ve a la página de registro de tu aplicación
2. Registra una cuenta con:
   - **Email**: juanandressalcedo909@gmail.com
   - **Contraseña**: La que prefieras (ej: Admin2024!)
3. **IMPORTANTE**: Revisa tu bandeja de entrada en Gmail
4. Confirma tu email haciendo clic en el link que te envió Supabase
5. Una vez confirmado, continúa al paso 3

#### **Opción B: Crear desde Dashboard de Supabase**

1. Ve a **Authentication** → **Users** en el Dashboard de Supabase
2. Haz clic en **Add user** → **Create new user**
3. Ingresa:
   - Email: `juanandressalcedo909@gmail.com`
   - Password: La que prefieras
   - ✅ Marca **Auto Confirm User** (para que no tengas que confirmar el email)
4. Copia el **User UID** que se genera
5. Continúa al paso 3

---

### 3️⃣ ACTUALIZAR el email en la base de datos

1. En el Dashboard de Supabase, ve a **SQL Editor**
2. Ejecuta el script: `105_update_admin_email.sql`
3. Verifica que el resultado muestre los 3 registros actualizados

---

### 4️⃣ CONFIGURAR permisos de Super Admin

1. En el SQL Editor, ejecuta el script: `103_setup_super_admin_with_uid.sql`
2. **IMPORTANTE**: Si el UID cambió, edita la línea 5 del script con el nuevo UID:
   \`\`\`sql
   v_user_id UUID := '8acf30e0-c543-4b4c-9872-3a77d0863b18'; -- Cambia este UID si es necesario
   \`\`\`
3. Este script te asignará TODOS los permisos del sistema

---

### 5️⃣ INICIAR SESIÓN

1. Ve a la página de login de tu aplicación
2. Ingresa:
   - **Email**: juanandressalcedo909@gmail.com
   - **Contraseña**: La que configuraste
3. ¡Listo! Ahora tienes acceso completo como Super Administrador

---

## ✅ VERIFICACIÓN FINAL

Para verificar que todo está correcto, ejecuta este query en SQL Editor:

\`\`\`sql
-- Ver información completa del Super Admin
SELECT 
  p.email,
  p.full_name,
  e.first_name || ' ' || e.last_name as employee_name,
  e.employee_code,
  COUNT(DISTINCT up.permission_id) as total_permissions,
  epa.is_active as portal_activo
FROM profiles p
LEFT JOIN employees e ON e.email = p.email
LEFT JOIN user_permissions up ON up.user_id = p.id
LEFT JOIN employee_portal_access epa ON epa.email = p.email
WHERE p.email = 'juanandressalcedo909@gmail.com'
GROUP BY p.email, p.full_name, e.first_name, e.last_name, e.employee_code, epa.is_active;
\`\`\`

Deberías ver:
- ✅ Email: juanandressalcedo909@gmail.com
- ✅ Nombre completo
- ✅ Total de permisos: 50+ (todos los permisos del sistema)
- ✅ Portal activo: true

---

## 🆘 SOLUCIÓN DE PROBLEMAS

### Problema: "Email not confirmed"
- **Solución**: Revisa tu Gmail y confirma el email con el link que te envió Supabase
- **Alternativa**: En Dashboard → Authentication → Users, busca el usuario y haz clic en "Confirm email"

### Problema: "Invalid login credentials"
- **Solución**: Verifica que estés usando la contraseña correcta
- **Alternativa**: Usa "Forgot password" para resetear la contraseña

### Problema: "No permissions"
- **Solución**: Ejecuta nuevamente el script `103_setup_super_admin_with_uid.sql`

---

## 📝 RESUMEN

1. ✅ Eliminar usuario antiguo (admin@kyros.com)
2. ✅ Registrarte con juanandressalcedo909@gmail.com
3. ✅ Confirmar el email
4. ✅ Ejecutar script 105_update_admin_email.sql
5. ✅ Ejecutar script 103_setup_super_admin_with_uid.sql
6. ✅ Iniciar sesión y disfrutar del acceso completo
