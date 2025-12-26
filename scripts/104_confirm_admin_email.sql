-- Script para confirmar el email del administrador
-- NOTA: Este script NO puede modificar auth.users directamente
-- Debes confirmar el email de una de estas 3 formas:

-- OPCIÓN 1: Desde el Dashboard de Supabase (RECOMENDADO)
-- 1. Ve a: https://supabase.com/dashboard/project/grhneyrvucooetfubjnt/auth/users
-- 2. Busca el usuario admin@kyros.com
-- 3. Haz clic en los tres puntos (...)
-- 4. Selecciona "Confirm email"

-- OPCIÓN 2: Deshabilitar confirmación de email (solo para desarrollo)
-- 1. Ve a: https://supabase.com/dashboard/project/grhneyrvucooetfubjnt/auth/settings
-- 2. Busca "Email confirmation"
-- 3. Desactiva "Enable email confirmation"
-- 4. El usuario podrá iniciar sesión sin confirmar

-- OPCIÓN 3: Usar SQL directo en auth.users (requiere permisos especiales)
-- Este código solo funciona si lo ejecutas directamente en el SQL Editor del dashboard:
-- UPDATE auth.users 
-- SET email_confirmed_at = NOW(), 
--     confirmed_at = NOW()
-- WHERE email = 'admin@kyros.com';

-- Mientras tanto, verificamos que el perfil existe
SELECT 
  id,
  email,
  full_name,
  role,
  created_at
FROM profiles
WHERE id = '8acf30e0-c543-4b4c-9872-3a77d0863b18';

-- Y que tiene permisos
SELECT 
  p.module,
  p.action,
  p.display_name
FROM user_permissions up
JOIN permissions p ON up.permission_id = p.id
WHERE up.user_id = '8acf30e0-c543-4b4c-9872-3a77d0863b18'
  AND up.is_active = true
ORDER BY p.module, p.action;
