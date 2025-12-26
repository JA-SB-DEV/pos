# Crear Super Administrador

Hay 3 formas de crear el Super Administrador:

## Opción 1: Registro Manual (Más Fácil)

1. Ve a tu aplicación en https://v0.app o tu URL de producción
2. Haz clic en "Registrarse"
3. Usa estas credenciales:
   - Email: `admin@kyros.com`
   - Contraseña: `admin123`
4. Verifica tu email si es necesario
5. Ve a Supabase Dashboard > Authentication > Users
6. Copia el ID del usuario recién creado
7. Edita `scripts/101_create_super_admin_v2.sql`
8. Reemplaza `'TU_USER_ID_AQUI'` con el ID real (línea 15)
9. Ejecuta el script en Supabase

## Opción 2: Script Node.js (Automático)

1. Asegúrate de tener las variables de entorno:
   \`\`\`bash
   NEXT_PUBLIC_SUPABASE_URL=tu_url
   SUPABASE_SERVICE_ROLE_KEY=tu_service_role_key
   \`\`\`

2. Ejecuta el script:
   \`\`\`bash
   npx tsx scripts/create-super-admin.ts
   \`\`\`

3. El script creará automáticamente:
   - Usuario en auth.users
   - Perfil completo
   - Todos los permisos
   - Empleado asociado

## Opción 3: Desde Supabase Dashboard

1. Ve a Authentication > Users
2. Haz clic en "Add user"
3. Email: `admin@kyros.com`
4. Contraseña: `admin123`
5. Marca "Auto Confirm User"
6. Copia el ID generado
7. Ejecuta `scripts/101_create_super_admin_v2.sql` con el ID

---

## Verificar que funcionó

Ejecuta `scripts/102_verify_super_admin.sql` para verificar que todo se creó correctamente.

## Después del primer login

IMPORTANTE: Cambia la contraseña desde el perfil de usuario por seguridad.
