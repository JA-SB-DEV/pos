-- Script para vincular usuarios existentes con empleados
-- Este script crea empleados para usuarios que no tienen uno asociado

-- Insertar empleados para usuarios existentes que no tienen empleado
INSERT INTO employees (
  email,
  first_name,
  last_name,
  employee_code,
  status,
  employment_type,
  contract_type,
  salary_type,
  hire_date,
  contract_start_date,
  qr_code,
  department,
  phone,
  location_id,
  salary,
  position,
  created_at
)
SELECT 
  p.email,
  SPLIT_PART(p.full_name, ' ', 1) as first_name,
  COALESCE(SUBSTRING(p.full_name FROM POSITION(' ' IN p.full_name) + 1), SPLIT_PART(p.full_name, ' ', 1)) as last_name,
  'EMP-' || EXTRACT(EPOCH FROM NOW())::bigint || '-' || SUBSTRING(p.id::text, 1, 4) as employee_code,
  'active' as status,
  'full_time' as employment_type,
  'indefinite' as contract_type,
  'fixed' as salary_type,
  CURRENT_DATE as hire_date,
  CURRENT_DATE as contract_start_date,
  'QR-' || UPPER(SUBSTRING(p.id::text, 1, 8)) as qr_code,
  COALESCE(p.department, 'Sin departamento') as department,
  p.phone,
  (SELECT id FROM locations WHERE is_active = true LIMIT 1) as location_id,
  0 as salary,
  COALESCE(p.department, 'Empleado General') as position, -- Agregado campo position requerido
  NOW() as created_at
FROM profiles p
WHERE NOT EXISTS (
  SELECT 1 FROM employees e WHERE e.email = p.email
)
AND p.email IS NOT NULL
AND p.email != '';

-- Actualizar el código QR de empleados que no lo tienen
UPDATE employees 
SET qr_code = 'QR-' || UPPER(SUBSTRING(id::text, 1, 8))
WHERE qr_code IS NULL OR qr_code = '';

-- Mensaje de confirmación
DO $$
DECLARE
  created_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO created_count
  FROM employees
  WHERE created_at > NOW() - INTERVAL '1 minute';
  
  RAISE NOTICE 'Se crearon % empleados para usuarios existentes', created_count;
END $$;
