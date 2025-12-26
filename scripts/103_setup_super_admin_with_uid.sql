-- Script para configurar Super Administrador con UID específico
-- UID: 8acf30e0-c543-4b4c-9872-3a77d0863b18

DO $$
DECLARE
  v_user_id UUID := '8acf30e0-c543-4b4c-9872-3a77d0863b18';
  v_employee_id UUID;
  v_permission_id UUID;
  v_count INTEGER;
  v_portal_access_id UUID;
BEGIN
  RAISE NOTICE 'Configurando Super Administrador con UID: %', v_user_id;

  -- 1. Verificar si el perfil ya existe
  SELECT COUNT(*) INTO v_count FROM profiles WHERE id = v_user_id;
  
  IF v_count = 0 THEN
    -- Crear perfil si no existe
    INSERT INTO profiles (id, email, full_name, created_at, updated_at)
    VALUES (
      v_user_id,
      'admin@kyros.com',
      'Super Administrador',
      NOW(),
      NOW()
    );
    RAISE NOTICE 'Perfil creado exitosamente';
  ELSE
    -- Actualizar perfil existente
    UPDATE profiles 
    SET 
      email = 'admin@kyros.com',
      full_name = 'Super Administrador',
      updated_at = NOW()
    WHERE id = v_user_id;
    RAISE NOTICE 'Perfil actualizado';
  END IF;

  -- 2. Buscar empleado por email ya que no hay user_id
  SELECT id INTO v_employee_id FROM employees WHERE email = 'admin@kyros.com';
  
  IF v_employee_id IS NULL THEN
    -- Crear empleado usando columnas correctas del schema
    INSERT INTO employees (
      employee_code,
      first_name,
      last_name,
      email,
      phone,
      position,
      department,
      hire_date,
      salary,
      status,
      attendance_pin,
      employment_type,  -- Changed from 'full-time' to 'full_time'
      contract_type,
      salary_type,
      created_at
    ) VALUES (
      'ADMIN-0001',
      'Super',
      'Administrador',
      'admin@kyros.com',
      '0000000000',
      'Administrador del Sistema',
      'Administración',
      CURRENT_DATE,
      0,
      'active',
      '000000',
      'full_time',      -- Valid value per employees_employment_type_check
      'indefinite',     -- Valid value per employees_contract_type_check
      'fixed',          -- Changed from 'monthly' to 'fixed'
      NOW()
    )
    RETURNING id INTO v_employee_id;
    RAISE NOTICE 'Empleado creado con ID: %', v_employee_id;
  ELSE
    -- Actualizar empleado existente
    UPDATE employees
    SET
      employee_code = 'ADMIN-0001',
      first_name = 'Super',
      last_name = 'Administrador',
      email = 'admin@kyros.com',
      position = 'Administrador del Sistema',
      department = 'Administración',
      status = 'active',
      attendance_pin = '000000',
      employment_type = 'full_time',
      contract_type = 'indefinite',
      salary_type = 'fixed'
    WHERE id = v_employee_id;
    RAISE NOTICE 'Empleado actualizado';
  END IF;

  -- 3. Eliminar permisos existentes para este usuario
  DELETE FROM user_permissions WHERE user_id = v_user_id;
  RAISE NOTICE 'Permisos anteriores eliminados';

  -- 4. Asignar TODOS los permisos disponibles
  FOR v_permission_id IN 
    SELECT id FROM permissions
  LOOP
    INSERT INTO user_permissions (user_id, permission_id, granted_at, is_active)
    VALUES (v_user_id, v_permission_id, NOW(), true)
    ON CONFLICT DO NOTHING;
  END LOOP;

  -- Contar permisos asignados
  SELECT COUNT(*) INTO v_count FROM user_permissions WHERE user_id = v_user_id;
  RAISE NOTICE 'Total de permisos asignados: %', v_count;

  -- 5. Habilitar acceso al portal de empleados
  -- Fixed ON CONFLICT error by checking if record exists first
  SELECT id INTO v_portal_access_id 
  FROM employee_portal_access 
  WHERE employee_id = v_employee_id;
  
  IF v_portal_access_id IS NULL THEN
    -- Crear nuevo acceso al portal
    INSERT INTO employee_portal_access (
      employee_id, 
      email,
      is_active, 
      created_at,
      password_hash
    )
    VALUES (
      v_employee_id, 
      'admin@kyros.com',
      true, 
      NOW(),
      '$2a$10$dummyHashForSetup'
    );
    RAISE NOTICE 'Acceso al portal de empleados creado';
  ELSE
    -- Actualizar acceso existente
    UPDATE employee_portal_access
    SET
      is_active = true,
      email = 'admin@kyros.com',
      updated_at = NOW()
    WHERE id = v_portal_access_id;
    RAISE NOTICE 'Acceso al portal de empleados actualizado';
  END IF;

  RAISE NOTICE '==============================================';
  RAISE NOTICE 'Super Administrador configurado exitosamente!';
  RAISE NOTICE '==============================================';
  RAISE NOTICE 'UID: %', v_user_id;
  RAISE NOTICE 'Email: admin@kyros.com';
  RAISE NOTICE 'PIN de Asistencia: 000000';
  RAISE NOTICE 'Permisos totales: %', v_count;
  RAISE NOTICE '==============================================';

EXCEPTION
  WHEN OTHERS THEN
    RAISE EXCEPTION 'Error al configurar super administrador: %', SQLERRM;
END $$;
