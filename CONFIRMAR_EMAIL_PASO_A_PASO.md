# Confirmar Email del Super Administrador

## Email: admin@kyros.com
## UID: 8acf30e0-c543-4b4c-9872-3a77d0863b18

---

## ✅ SOLUCIÓN MÁS RÁPIDA: Dashboard de Supabase

### Paso 1: Abrir Dashboard de Supabase
1. Ve a: https://supabase.com/dashboard
2. Inicia sesión con tu cuenta
3. Selecciona tu proyecto "Kyros ERP CRM"

### Paso 2: Ir a Authentication
1. En el menú lateral izquierdo, haz clic en **"Authentication"**
2. Haz clic en **"Users"**

### Paso 3: Encontrar el Usuario
1. Busca el usuario con email: **admin@kyros.com**
2. Verás que tiene un icono o etiqueta que dice "Email not confirmed"

### Paso 4: Confirmar Email
1. Haz clic en el usuario admin@kyros.com
2. En la página de detalles del usuario, busca el botón **"Confirm Email"** o **"Verify Email"**
3. Haz clic en ese botón
4. ✅ ¡Listo! El email ahora está confirmado

---

## 🔧 ALTERNATIVA: SQL (Requiere acceso directo a PostgreSQL)

Si tienes acceso directo a la base de datos PostgreSQL de Supabase:

\`\`\`sql
-- ADVERTENCIA: Solo funciona con acceso directo a PostgreSQL
UPDATE auth.users 
SET email_confirmed_at = NOW(),
    confirmed_at = NOW()
WHERE id = '8acf30e0-c543-4b4c-9872-3a77d0863b18';
\`\`\`

**NOTA**: Este SQL NO funcionará en el ejecutor de scripts de v0 porque la tabla `auth.users` 
no es accesible desde el contexto de aplicación por razones de seguridad.

---

## 📧 ALTERNATIVA 2: Reenviar Email de Confirmación

Si prefieres que el usuario confirme su email de forma natural:

1. Ve al login de tu aplicación
2. Intenta iniciar sesión con admin@kyros.com
3. Haz clic en "Reenviar email de confirmación"
4. Revisa la bandeja de entrada (o spam) de admin@kyros.com
5. Haz clic en el link de confirmación del email

---

## ⚠️ Después de Confirmar el Email

Una vez confirmado el email, ejecuta el script:

**scripts/103_setup_super_admin_with_uid.sql**

Este script configurará:
- ✅ Perfil de usuario
- ✅ Empleado asociado
- ✅ Todos los permisos del sistema
- ✅ Acceso al portal de empleados

---

## 🆘 ¿Necesitas Ayuda?

Si ninguna de estas opciones funciona:

1. Puedes crear un nuevo usuario con un email diferente
2. O puedo ayudarte a usar la API de Supabase Admin para confirmar el email programáticamente
