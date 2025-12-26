-- IMPORTANTE: Este script asigna permisos a un usuario EXISTENTE
-- Primero debes crear el usuario desde la UI de autenticación de Supabase
-- o mediante el formulario de registro de la aplicación

-- INSTRUCCIONES:
-- 1. Ve a https://v0.app o tu aplicación
-- 2. Regístrate con: admin@kyros.com
-- 3. Verifica el email si es necesario
-- 4. Copia el ID del usuario desde Supabase Dashboard > Authentication > Users
-- 5. Reemplaza 'TU_USER_ID_AQUI' en la línea 15 con el ID real
-- 6. Ejecuta este script

DO $$
DECLARE
  v_user_id UUID := 'TU_USER_ID_AQUI'; -- REEMPLAZAR CON EL ID REAL DEL USUARIO
  v_permission_count INTEGER;
BEGIN
  -- Verificar que el usuario existe en auth.users
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = v_user_id) THEN
    RAISE EXCEPTION 'El usuario con ID % no existe en auth.users. Crea primero el usuario mediante registro.', v_user_id;
  END IF;

  RAISE NOTICE 'Usuario encontrado, procediendo a configurar permisos...';

  -- Actualizar perfil a super admin
  UPDATE profiles 
  SET 
    full_name = 'Super Administrador',
    role = 'admin',
    department = 'Administración',
    phone = '+57 300 000 0000',
    updated_at = NOW()
  WHERE id = v_user_id;

  -- Si el perfil no existe, crearlo
  IF NOT FOUND THEN
    INSERT INTO profiles (
      id,
      email,
      full_name,
      role,
      department,
      phone,
      created_at,
      updated_at
    ) VALUES (
      v_user_id,
      (SELECT email FROM auth.users WHERE id = v_user_id),
      'Super Administrador',
      'admin',
      'Administración',
      '+57 300 000 0000',
      NOW(),
      NOW()
    );
    RAISE NOTICE 'Perfil creado';
  ELSE
    RAISE NOTICE 'Perfil actualizado';
  END IF;

  -- Eliminar permisos existentes
  DELETE FROM user_permissions WHERE user_id = v_user_id;

  -- Asignar TODOS los permisos
  INSERT INTO user_permissions (user_id, permission_id, granted_at, granted_by, is_active)
  SELECT 
    v_user_id,
    p.id,
    NOW(),
    v_user_id,
    true
  FROM permissions p;

  SELECT COUNT(*) INTO v_permission_count FROM user_permissions WHERE user_id = v_user_id;
  RAISE NOTICE 'Permisos asignados: %', v_permission_count;

  -- Crear o actualizar empleado
  INSERT INTO employees (
    id,
    employee_code,
    first_name,
    last_name,
    email,
    phone,
    position,
    department,
    hire_date,
    status,
    salary,
    salary_type,
    employment_type,
    contract_type,
    created_by,
    created_at,
    updated_at
  ) VALUES (
    v_user_id,
    'EMP-0001',
    'Super',
    'Administrador',
    (SELECT email FROM auth.users WHERE id = v_user_id),
    '+57 300 000 0000',
    'Administrador del Sistema',
    'Administración',
    CURRENT_DATE,
    'active',
    0,
    'monthly',
    'full_time',
    'indefinite',
    v_user_id,
    NOW(),
    NOW()
  )
  ON CONFLICT (id) DO UPDATE SET
    employee_code = 'EMP-0001',
    first_name = 'Super',
    last_name = 'Administrador',
    position = 'Administrador del Sistema',
    status = 'active',
    updated_at = NOW();

  RAISE NOTICE 'Empleado creado/actualizado';

  -- Crear o actualizar acceso al portal
  INSERT INTO employee_portal_access (
    id,
    employee_id,
    email,
    password_hash,
    is_active,
    created_at,
    updated_at
  ) VALUES (
    gen_random_uuid(),
    v_user_id,
    (SELECT email FROM auth.users WHERE id = v_user_id),
    crypt('admin123', gen_salt('bf')),
    true,
    NOW(),
    NOW()
  )
  ON CONFLICT (employee_id) DO UPDATE SET
    is_active = true,
    updated_at = NOW();

  RAISE NOTICE '=========================================';
  RAISE NOTICE 'SUPER ADMINISTRADOR CONFIGURADO EXITOSAMENTE';
  RAISE NOTICE '=========================================';
  RAISE NOTICE 'User ID: %', v_user_id;
  RAISE NOTICE 'Email: %', (SELECT email FROM auth.users WHERE id = v_user_id);
  RAISE NOTICE 'Permisos totales: %', v_permission_count;
  RAISE NOTICE '=========================================';

EXCEPTION
  WHEN OTHERS THEN
    RAISE EXCEPTION 'Error al configurar super administrador: %', SQLERRM;
END $$;
