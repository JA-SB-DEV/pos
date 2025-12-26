-- Script para verificar que el Super Administrador fue creado correctamente

SELECT 
  '=========================================' as separator
UNION ALL
SELECT 'VERIFICACIÓN DEL SUPER ADMINISTRADOR'
UNION ALL
SELECT '========================================='
UNION ALL
SELECT '';

-- Verificar perfil
SELECT 
  'PERFIL:' as info,
  p.id::text as user_id,
  p.email,
  p.full_name,
  p.role,
  p.department
FROM profiles p
WHERE p.email = 'admin@kyros.com';

-- Verificar permisos
SELECT 
  'PERMISOS ASIGNADOS:' as info,
  COUNT(*)::text as total_permisos
FROM user_permissions up
JOIN profiles p ON up.user_id = p.id
WHERE p.email = 'admin@kyros.com' AND up.is_active = true;

-- Listar módulos con acceso
SELECT 
  'MÓDULOS CON ACCESO:' as info,
  perm.module,
  COUNT(*)::text as permisos_por_modulo
FROM user_permissions up
JOIN profiles p ON up.user_id = p.id
JOIN permissions perm ON up.permission_id = perm.id
WHERE p.email = 'admin@kyros.com' AND up.is_active = true
GROUP BY perm.module
ORDER BY perm.module;

-- Verificar empleado
SELECT 
  'EMPLEADO ASOCIADO:' as info,
  e.employee_code,
  e.first_name || ' ' || e.last_name as nombre_completo,
  e.position,
  e.status
FROM employees e
JOIN profiles p ON e.id = p.id
WHERE p.email = 'admin@kyros.com';

-- Verificar acceso al portal
SELECT 
  'ACCESO AL PORTAL:' as info,
  CASE WHEN epa.is_active THEN 'ACTIVO' ELSE 'INACTIVO' END as estado,
  epa.email
FROM employee_portal_access epa
WHERE epa.email = 'admin@kyros.com';

SELECT 
  '=========================================' as separator
UNION ALL
SELECT 'VERIFICACIÓN COMPLETADA'
UNION ALL
SELECT '=========================================';
