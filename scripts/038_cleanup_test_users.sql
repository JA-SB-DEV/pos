-- Script para eliminar todos los usuarios de prueba excepto juanandressalcedo909@gmail.com
-- ADVERTENCIA: Este script eliminará datos permanentemente

DO $$ 
DECLARE
  v_user_id UUID;
  v_email TEXT := 'juanandressalcedo909@gmail.com';
BEGIN
  -- Obtener el user_id del usuario a mantener
  SELECT id INTO v_user_id 
  FROM auth.users 
  WHERE email = v_email;

  IF v_user_id IS NULL THEN
    RAISE NOTICE 'Usuario % no encontrado', v_email;
    RETURN;
  END IF;

  RAISE NOTICE 'Manteniendo usuario: % (ID: %)', v_email, v_user_id;

  -- Eliminar datos relacionados de otros usuarios
  
  -- Eliminar permisos de usuarios
  DELETE FROM user_permissions 
  WHERE user_id IN (
    SELECT id FROM profiles WHERE id != v_user_id
  );
  
  -- Eliminar empleados de otros usuarios
  DELETE FROM employees 
  WHERE email NOT IN (v_email, 'andressalcedo909@gmail.com')
  AND id NOT IN (
    SELECT id FROM employees WHERE email = v_email OR email = 'andressalcedo909@gmail.com'
  );
  
  -- Eliminar perfiles de otros usuarios
  DELETE FROM profiles 
  WHERE id != v_user_id;
  
  -- Nota: La eliminación de auth.users requiere privilegios especiales
  -- y debe hacerse con cuidado. Por ahora solo limpiamos las tablas públicas
  
  RAISE NOTICE 'Limpieza completada. Solo queda el usuario: %', v_email;
  
END $$;

-- Verificar usuarios restantes
SELECT email, created_at 
FROM auth.users 
ORDER BY created_at;
