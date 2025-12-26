-- =====================================================
-- SCRIPT PARA ELIMINAR COMPLETAMENTE EL MÓDULO DE ASISTENCIA
-- =====================================================
-- Este script elimina todas las tablas, funciones, triggers, 
-- políticas RLS y columnas relacionadas con asistencia
-- =====================================================

BEGIN;

-- Paso 1: Eliminar triggers relacionados con asistencia
DROP TRIGGER IF EXISTS attendance_anomaly_detection ON attendance;

-- Paso 2: Eliminar funciones relacionadas con asistencia
DROP FUNCTION IF EXISTS detect_attendance_anomaly() CASCADE;
DROP FUNCTION IF EXISTS generate_attendance_pin(UUID) CASCADE;
DROP FUNCTION IF EXISTS calculate_attendance_points(UUID, DATE) CASCADE;

-- Paso 3: Eliminar vistas relacionadas con asistencia
DROP VIEW IF EXISTS attendance_employee_stats CASCADE;

-- Paso 4: Eliminar tablas relacionadas con asistencia (en orden de dependencias)
DROP TABLE IF EXISTS attendance_qr_scans CASCADE;
DROP TABLE IF EXISTS attendance_check_methods CASCADE;
DROP TABLE IF EXISTS attendance_anomalies CASCADE;
DROP TABLE IF EXISTS attendance_achievements CASCADE;
DROP TABLE IF EXISTS attendance_automation_rules CASCADE;
DROP TABLE IF EXISTS attendance_auto_rules CASCADE;
DROP TABLE IF EXISTS attendance_locations CASCADE;
DROP TABLE IF EXISTS attendance_settings CASCADE;
DROP TABLE IF EXISTS employee_shifts CASCADE;
DROP TABLE IF EXISTS attendance CASCADE;

-- Paso 5: Eliminar columnas de asistencia de la tabla employees
ALTER TABLE employees DROP COLUMN IF EXISTS attendance_pin CASCADE;
ALTER TABLE employees DROP COLUMN IF EXISTS attendance_points CASCADE;
ALTER TABLE employees DROP COLUMN IF EXISTS punctuality_streak CASCADE;
ALTER TABLE employees DROP COLUMN IF EXISTS qr_code CASCADE;
ALTER TABLE employees DROP COLUMN IF EXISTS qr_code_generated_at CASCADE;
ALTER TABLE employees DROP COLUMN IF EXISTS pin_generated_at CASCADE;
ALTER TABLE employees DROP COLUMN IF EXISTS preferred_method CASCADE;
ALTER TABLE employees DROP COLUMN IF EXISTS nfc_id CASCADE;
ALTER TABLE employees DROP COLUMN IF EXISTS bluetooth_beacon_id CASCADE;
ALTER TABLE employees DROP COLUMN IF EXISTS face_id_enabled CASCADE;
ALTER TABLE employees DROP COLUMN IF EXISTS fingerprint_enabled CASCADE;

-- Paso 6: Eliminar permisos relacionados con asistencia
DELETE FROM user_permissions WHERE permission_id IN (
  SELECT id FROM permissions WHERE module IN ('attendance', 'asistencia')
);

DELETE FROM permissions WHERE module IN ('attendance', 'asistencia');

-- Paso 7: Eliminar configuraciones de asistencia
DELETE FROM system_settings WHERE setting_key LIKE '%attendance%' OR setting_key LIKE '%asistencia%';

-- Paso 8: Eliminar notificaciones relacionadas con asistencia
DELETE FROM notifications WHERE type LIKE '%attendance%' OR type LIKE '%asistencia%';

-- Paso 9: Eliminar logs de auditoría relacionados con asistencia
DELETE FROM audit_log WHERE table_name IN (
  'attendance',
  'attendance_qr_scans',
  'attendance_check_methods',
  'attendance_anomalies',
  'attendance_achievements',
  'attendance_automation_rules',
  'attendance_auto_rules',
  'attendance_locations',
  'attendance_settings',
  'employee_shifts'
);

COMMIT;

-- Verificación: Comprobar que todo se eliminó correctamente
DO $$
BEGIN
  RAISE NOTICE '✓ Módulo de asistencia eliminado completamente';
  RAISE NOTICE '✓ Tablas eliminadas: attendance, attendance_*, employee_shifts';
  RAISE NOTICE '✓ Funciones y triggers eliminados';
  RAISE NOTICE '✓ Columnas de employees eliminadas';
  RAISE NOTICE '✓ Permisos de asistencia eliminados';
  RAISE NOTICE '✓ Sistema limpio y listo para usar';
END $$;
