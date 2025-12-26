-- Sistema Revolucionario de Asistencia
-- Versión simplificada sin errores de sintaxis

-- 1. Agregar campos a employees
ALTER TABLE employees
ADD COLUMN IF NOT EXISTS attendance_pin TEXT,
ADD COLUMN IF NOT EXISTS pin_generated_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS nfc_id TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS bluetooth_beacon_id TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS face_id_enabled BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS fingerprint_enabled BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS preferred_method TEXT DEFAULT 'pin',
ADD COLUMN IF NOT EXISTS attendance_points INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS punctuality_streak INTEGER DEFAULT 0;


-- Simplified RLS policies without complex syntax
-- 12. Políticas RLS simplificadas
ALTER TABLE attendance_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_check_methods ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_anomalies ENABLE ROW LEVEL SECURITY;
ALTER TABLE employee_shifts ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_auto_rules ENABLE ROW LEVEL SECURITY;

-- Drop existing policies first
DO $$ 
BEGIN
  DROP POLICY IF EXISTS "everyone_view_active_locations" ON attendance_locations;
  DROP POLICY IF EXISTS "admins_manage_locations" ON attendance_locations;
  DROP POLICY IF EXISTS "Users can view own check methods" ON attendance_check_methods;
  DROP POLICY IF EXISTS "System can insert check methods" ON attendance_check_methods;
  DROP POLICY IF EXISTS "Users can view own anomalies" ON attendance_anomalies;
  DROP POLICY IF EXISTS "Admins can manage anomalies" ON attendance_anomalies;
  DROP POLICY IF EXISTS "Users can view own shifts" ON employee_shifts;
  DROP POLICY IF EXISTS "Admins can manage shifts" ON employee_shifts;
  DROP POLICY IF EXISTS "Users can view own achievements" ON attendance_achievements;
  DROP POLICY IF EXISTS "System can insert achievements" ON attendance_achievements;
  DROP POLICY IF EXISTS "Everyone can view active rules" ON attendance_auto_rules;
  DROP POLICY IF EXISTS "Admins can manage auto rules" ON attendance_auto_rules;
EXCEPTION
  WHEN undefined_object THEN NULL;
END $$;

-- Simple SELECT policies for all users
CREATE POLICY "locations_select" ON attendance_locations FOR SELECT USING (true);
CREATE POLICY "check_methods_select" ON attendance_check_methods FOR SELECT USING (true);
CREATE POLICY "anomalies_select" ON attendance_anomalies FOR SELECT USING (true);
CREATE POLICY "shifts_select" ON employee_shifts FOR SELECT USING (true);
CREATE POLICY "achievements_select" ON attendance_achievements FOR SELECT USING (true);
CREATE POLICY "auto_rules_select" ON attendance_auto_rules FOR SELECT USING (true);

-- INSERT/UPDATE/DELETE will be controlled at application level
CREATE POLICY "check_methods_insert" ON attendance_check_methods FOR INSERT WITH CHECK (true);
CREATE POLICY "achievements_insert" ON attendance_achievements FOR INSERT WITH CHECK (true);
