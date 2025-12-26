-- Script para actualizar el email del administrador al correo accesible
-- Email nuevo: juanandressalcedo909@gmail.com
-- UID: 8acf30e0-c543-4b4c-9872-3a77d0863b18

DO $$
BEGIN
  RAISE NOTICE 'Actualizando email del administrador...';
  
  -- 1. Actualizar email en la tabla profiles
  UPDATE profiles 
  SET 
    email = 'juanandressalcedo909@gmail.com',
    updated_at = NOW()
  WHERE id = '8acf30e0-c543-4b4c-9872-3a77d0863b18';
  
  RAISE NOTICE 'Email actualizado en profiles';
  
  -- 2. Actualizar email en la tabla employees
  UPDATE employees 
  SET 
    email = 'juanandressalcedo909@gmail.com',
    updated_at = NOW()
  WHERE email = 'admin@kyros.com' OR id IN (
    SELECT id FROM employees WHERE first_name = 'Super' AND last_name = 'Admin'
  );
  
  RAISE NOTICE 'Email actualizado en employees';
  
  -- 3. Actualizar email en employee_portal_access
  UPDATE employee_portal_access
  SET 
    email = 'juanandressalcedo909@gmail.com',
    updated_at = NOW()
  WHERE email = 'admin@kyros.com' OR employee_id IN (
    SELECT id FROM employees WHERE first_name = 'Super' AND last_name = 'Admin'
  );
  
  RAISE NOTICE 'Email actualizado en employee_portal_access';
  
  RAISE NOTICE 'Email del administrador actualizado exitosamente!';
  
EXCEPTION
  WHEN OTHERS THEN
    RAISE EXCEPTION 'Error al actualizar email: %', SQLERRM;
END $$;

-- Verificar que todo se actualizó correctamente
SELECT 
  'Perfil' as tabla,
  email,
  full_name
FROM profiles 
WHERE id = '8acf30e0-c543-4b4c-9872-3a77d0863b18'

UNION ALL

SELECT 
  'Empleado' as tabla,
  email,
  first_name || ' ' || last_name as full_name
FROM employees 
WHERE email = 'juanandressalcedo909@gmail.com'

UNION ALL

SELECT 
  'Portal Access' as tabla,
  email,
  'Portal habilitado' as full_name
FROM employee_portal_access 
WHERE email = 'juanandressalcedo909@gmail.com';
