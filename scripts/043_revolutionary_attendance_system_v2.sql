-- Sistema Revolucionario de Asistencia - Version 2 Simplificada
-- Elimina dependencia de cámaras y QR, implementa métodos modernos y seguros

-- 1. Agregar nuevos campos a employees para métodos alternativos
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

-- 2. Tabla de ubicaciones autorizadas para geofencing
CREATE TABLE IF NOT EXISTS attendance_locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  latitude NUMERIC(10, 8) NOT NULL,
  longitude NUMERIC(11, 8) NOT NULL,
  radius_meters INTEGER DEFAULT 100,
  is_active BOOLEAN DEFAULT TRUE,
  location_type TEXT CHECK (location_type IN ('office', 'branch', 'warehouse', 'remote', 'client_site')),
  working_hours JSONB,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Tabla de métodos de registro usados
CREATE TABLE IF NOT EXISTS attendance_check_methods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attendance_id UUID REFERENCES attendance(id) ON DELETE CASCADE,
  method_type TEXT CHECK (method_type IN ('pin', 'nfc', 'beacon', 'face', 'fingerprint', 'manual', 'auto')),
  location_id UUID REFERENCES attendance_locations(id),
  device_info JSONB,
  verification_score NUMERIC(3, 2),
  ip_address INET,
  user_agent TEXT,
  is_suspicious BOOLEAN DEFAULT FALSE,
  suspicious_reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Tabla de anomalías y alertas
CREATE TABLE IF NOT EXISTS attendance_anomalies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
  attendance_id UUID REFERENCES attendance(id) ON DELETE CASCADE,
  anomaly_type TEXT CHECK (anomaly_type IN ('impossible_travel', 'unusual_time', 'suspicious_location', 'multiple_attempts', 'device_mismatch', 'pattern_break')),
  severity TEXT CHECK (severity IN ('low', 'medium', 'high', 'critical')) DEFAULT 'medium',
  description TEXT NOT NULL,
  auto_detected BOOLEAN DEFAULT TRUE,
  reviewed BOOLEAN DEFAULT FALSE,
  reviewed_by UUID REFERENCES profiles(id),
  reviewed_at TIMESTAMP WITH TIME ZONE,
  resolution_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Tabla de logros y gamificación
CREATE TABLE IF NOT EXISTS attendance_achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
  achievement_type TEXT CHECK (achievement_type IN ('perfect_week', 'perfect_month', 'early_bird', 'consistent', 'milestone_100', 'milestone_500', 'milestone_1000')),
  achievement_name TEXT NOT NULL,
  achievement_description TEXT,
  points_awarded INTEGER DEFAULT 0,
  earned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. Tabla de turnos programados
CREATE TABLE IF NOT EXISTS employee_shifts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
  day_of_week INTEGER CHECK (day_of_week BETWEEN 0 AND 6),
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  break_start TIME,
  break_end TIME,
  is_active BOOLEAN DEFAULT TRUE,
  effective_from DATE,
  effective_until DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. Tabla de reglas de automatización
CREATE TABLE IF NOT EXISTS attendance_automation_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  rule_type TEXT CHECK (rule_type IN ('auto_check_in', 'auto_check_out', 'auto_approve')),
  conditions JSONB NOT NULL,
  actions JSONB NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  priority INTEGER DEFAULT 0,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 8. Índices para optimizar consultas
CREATE INDEX IF NOT EXISTS idx_attendance_locations_active ON attendance_locations(is_active);
CREATE INDEX IF NOT EXISTS idx_attendance_check_methods_attendance ON attendance_check_methods(attendance_id);
CREATE INDEX IF NOT EXISTS idx_attendance_anomalies_employee ON attendance_anomalies(employee_id);
CREATE INDEX IF NOT EXISTS idx_attendance_anomalies_reviewed ON attendance_anomalies(reviewed);
CREATE INDEX IF NOT EXISTS idx_attendance_achievements_employee ON attendance_achievements(employee_id);
CREATE INDEX IF NOT EXISTS idx_employee_shifts_employee ON employee_shifts(employee_id);

-- 9. Función para generar PIN único
CREATE OR REPLACE FUNCTION generate_attendance_pin()
RETURNS TEXT AS $$
DECLARE
  new_pin TEXT;
  pin_exists BOOLEAN;
BEGIN
  LOOP
    new_pin := LPAD(FLOOR(RANDOM() * 1000000)::TEXT, 6, '0');
    SELECT EXISTS(SELECT 1 FROM employees WHERE attendance_pin = new_pin) INTO pin_exists;
    EXIT WHEN NOT pin_exists;
  END LOOP;
  RETURN new_pin;
END;
$$ LANGUAGE plpgsql;

-- 10. Función para calcular puntos de asistencia
CREATE OR REPLACE FUNCTION calculate_attendance_points(
  p_employee_id UUID,
  p_check_in_time TIMESTAMP WITH TIME ZONE
)
RETURNS INTEGER AS $$
DECLARE
  scheduled_time TIME;
  points INTEGER := 10;
  minutes_diff INTEGER;
BEGIN
  SELECT start_time INTO scheduled_time
  FROM employee_shifts
  WHERE employee_id = p_employee_id
    AND day_of_week = EXTRACT(DOW FROM p_check_in_time)
    AND is_active = TRUE
  LIMIT 1;

  IF scheduled_time IS NOT NULL THEN
    minutes_diff := EXTRACT(EPOCH FROM (p_check_in_time::TIME - scheduled_time)) / 60;
    
    IF minutes_diff <= -15 THEN
      points := 15;
    ELSIF minutes_diff <= 0 THEN
      points := 12;
    ELSIF minutes_diff <= 15 THEN
      points := 8;
    ELSE
      points := 5;
    END IF;
  END IF;

  RETURN points;
END;
$$ LANGUAGE plpgsql;

-- 11. Trigger para actualizar puntos al registrar asistencia
CREATE OR REPLACE FUNCTION update_attendance_points()
RETURNS TRIGGER AS $$
DECLARE
  points_earned INTEGER;
BEGIN
  IF NEW.check_in IS NOT NULL AND OLD.check_in IS NULL THEN
    points_earned := calculate_attendance_points(NEW.employee_id, NEW.check_in);
    
    UPDATE employees
    SET attendance_points = COALESCE(attendance_points, 0) + points_earned,
        punctuality_streak = CASE
          WHEN points_earned >= 12 THEN COALESCE(punctuality_streak, 0) + 1
          ELSE 0
        END
    WHERE id = NEW.employee_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_update_attendance_points ON attendance;
CREATE TRIGGER trigger_update_attendance_points
  AFTER INSERT OR UPDATE ON attendance
  FOR EACH ROW
  EXECUTE FUNCTION update_attendance_points();

-- 12. Habilitar RLS en nuevas tablas
ALTER TABLE attendance_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_check_methods ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_anomalies ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE employee_shifts ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_automation_rules ENABLE ROW LEVEL SECURITY;

-- 13. Políticas RLS básicas (todos pueden leer, solo admins pueden modificar)
CREATE POLICY attendance_locations_read ON attendance_locations FOR SELECT USING (true);
CREATE POLICY attendance_check_methods_read ON attendance_check_methods FOR SELECT USING (true);
CREATE POLICY attendance_anomalies_read ON attendance_anomalies FOR SELECT USING (true);
CREATE POLICY attendance_achievements_read ON attendance_achievements FOR SELECT USING (true);
CREATE POLICY employee_shifts_read ON employee_shifts FOR SELECT USING (true);
CREATE POLICY attendance_automation_rules_read ON attendance_automation_rules FOR SELECT USING (true);
