-- Script para crear un usuario Super Administrador con TODOS los permisos
-- IMPORTANTE: Ejecutar este script DESPUÉS de limpiar la base de datos

DO $$
DECLARE
  v_user_id UUID;
  v_permission_id UUID;
BEGIN
  -- Generar UUID para el super admin
  v_user_id := gen_random_uuid();
  
  RAISE NOTICE 'Creando Super Administrador...';
  RAISE NOTICE 'User ID: %', v_user_id;
  
  -- Crear perfil del super administrador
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
    'admin@kyros.com',
    'Super Administrador',
    'admin',
    'Administración',
    '+57 300 000 0000',
    NOW(),
    NOW()
  );
  
  RAISE NOTICE 'Perfil creado exitosamente';
  
  -- Asignar TODOS los permisos al super administrador
  INSERT INTO user_permissions (user_id, permission_id, granted_at, granted_by, is_active)
  SELECT 
    v_user_id,
    p.id,
    NOW(),
    v_user_id,
    true
  FROM permissions p;
  
  RAISE NOTICE 'Permisos asignados: % permisos', (SELECT COUNT(*) FROM permissions);
  
  -- Crear empleado asociado (opcional, para módulos de RR.HH.)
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
    'admin@kyros.com',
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
  );
  
  RAISE NOTICE 'Empleado creado exitosamente';
  
  -- Crear acceso al portal de empleados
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
    'admin@kyros.com',
    crypt('admin123', gen_salt('bf')), -- Contraseña: admin123
    true,
    NOW(),
    NOW()
  );
  
  RAISE NOTICE 'Acceso al portal creado exitosamente';
  RAISE NOTICE '=========================================';
  RAISE NOTICE 'SUPER ADMINISTRADOR CREADO EXITOSAMENTE';
  RAISE NOTICE '=========================================';
  RAISE NOTICE 'Email: admin@kyros.com';
  RAISE NOTICE 'Contraseña: admin123';
  RAISE NOTICE 'User ID: %', v_user_id;
  RAISE NOTICE 'Permisos totales: %', (SELECT COUNT(*) FROM user_permissions WHERE user_id = v_user_id);
  RAISE NOTICE '=========================================';
  RAISE NOTICE 'IMPORTANTE: Cambia la contraseña después del primer login';
  
EXCEPTION
  WHEN OTHERS THEN
    RAISE EXCEPTION 'Error al crear super administrador: %', SQLERRM;
END $$;
