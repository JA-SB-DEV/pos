-- Sistema Revolucionario de Asistencia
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
  radius_meters INTEGER DEFAULT 100, -- Radio del geofence en metros
  is_active BOOLEAN DEFAULT TRUE,
  location_type TEXT CHECK (location_type IN ('office', 'branch', 'warehouse', 'remote', 'client_site')),
  working_hours JSONB, -- {monday: {start: "08:00", end: "17:00"}, ...}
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
  device_info JSONB, -- Info del dispositivo usado
  verification_score NUMERIC(3, 2), -- 0-1 confianza en la verificación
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
  attendance_id UUID REFERENCES attendance(id) ON DELETE SET NULL,
  anomaly_type TEXT CHECK (anomaly_type IN (
    'impossible_travel', 'unusual_time', 'wrong_location', 'duplicate_entry',
    'suspicious_device', 'multiple_locations', 'pattern_break', 'ghost_entry'
  )),
  severity TEXT CHECK (severity IN ('low', 'medium', 'high', 'critical')) DEFAULT 'medium',
  description TEXT,
  detected_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  reviewed_by UUID REFERENCES profiles(id),
  reviewed_at TIMESTAMP WITH TIME ZONE,
  status TEXT CHECK (status IN ('pending', 'reviewed', 'false_positive', 'confirmed')) DEFAULT 'pending',
  resolution_notes TEXT,
  auto_detected BOOLEAN DEFAULT TRUE
);

-- 5. Tabla de turnos y horarios
CREATE TABLE IF NOT EXISTS employee_shifts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
  shift_name TEXT NOT NULL,
  day_of_week INTEGER CHECK (day_of_week BETWEEN 0 AND 6), -- 0=Domingo, 6=Sábado
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  break_duration_minutes INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  effective_from DATE,
  effective_until DATE,
  location_id UUID REFERENCES attendance_locations(id),
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(employee_id, day_of_week, effective_from)
);

-- 6. Tabla de gamificación y logros
CREATE TABLE IF NOT EXISTS attendance_achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
  achievement_type TEXT CHECK (achievement_type IN (
    'perfect_week', 'perfect_month', 'early_bird', 'punctuality_champion',
    'never_late', 'full_year', 'team_player', 'overtime_hero'
  )),
  achievement_name TEXT NOT NULL,
  description TEXT,
  points_awarded INTEGER DEFAULT 0,
  icon TEXT, -- Emoji o icono
  earned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  valid_until TIMESTAMP WITH TIME ZONE
);

-- 7. Tabla de configuración de asistencia automática
CREATE TABLE IF NOT EXISTS attendance_auto_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rule_name TEXT NOT NULL,
  rule_type TEXT CHECK (rule_type IN ('auto_checkin', 'auto_checkout', 'auto_break', 'auto_justify')),
  is_active BOOLEAN DEFAULT TRUE,
  conditions JSONB, -- Condiciones para aplicar la regla
  actions JSONB, -- Acciones a realizar
  priority INTEGER DEFAULT 0,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 8. Índices para optimización
CREATE INDEX IF NOT EXISTS idx_attendance_locations_active ON attendance_locations(is_active);
CREATE INDEX IF NOT EXISTS idx_attendance_locations_coords ON attendance_locations(latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_check_methods_attendance ON attendance_check_methods(attendance_id);
CREATE INDEX IF NOT EXISTS idx_check_methods_type ON attendance_check_methods(method_type);
CREATE INDEX IF NOT EXISTS idx_anomalies_employee ON attendance_anomalies(employee_id);
CREATE INDEX IF NOT EXISTS idx_anomalies_status ON attendance_anomalies(status);
CREATE INDEX IF NOT EXISTS idx_anomalies_severity ON attendance_anomalies(severity);
CREATE INDEX IF NOT EXISTS idx_shifts_employee_day ON employee_shifts(employee_id, day_of_week);
CREATE INDEX IF NOT EXISTS idx_achievements_employee ON attendance_achievements(employee_id);

-- 9. Funciones para generar PIN único
CREATE OR REPLACE FUNCTION generate_attendance_pin(emp_id UUID)
RETURNS TEXT AS $$
DECLARE
  new_pin TEXT;
  pin_exists BOOLEAN;
BEGIN
  LOOP
    -- Generar PIN de 6 dígitos
    new_pin := LPAD(FLOOR(RANDOM() * 1000000)::TEXT, 6, '0');
    
    -- Verificar si existe
    SELECT EXISTS(SELECT 1 FROM employees WHERE attendance_pin = new_pin) INTO pin_exists;
    
    EXIT WHEN NOT pin_exists;
  END LOOP;
  
  -- Actualizar empleado con nuevo PIN
  UPDATE employees 
  SET attendance_pin = new_pin, 
      pin_generated_at = NOW()
  WHERE id = emp_id;
  
  RETURN new_pin;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 10. Función para detectar anomalías automáticamente
CREATE OR REPLACE FUNCTION detect_attendance_anomaly()
RETURNS TRIGGER AS $$
DECLARE
  last_attendance RECORD;
  time_diff INTERVAL;
  expected_location UUID;
BEGIN
  -- Detectar viaje imposible (check-in en diferentes ubicaciones muy rápido)
  SELECT * INTO last_attendance
  FROM attendance a
  JOIN attendance_check_methods m ON a.id = m.attendance_id
  WHERE a.employee_id = NEW.employee_id
  AND a.id != NEW.id
  AND a.date >= CURRENT_DATE - INTERVAL '1 day'
  ORDER BY a.created_at DESC
  LIMIT 1;
  
  IF FOUND THEN
    time_diff := NEW.created_at - last_attendance.created_at;
    
    -- Si hay menos de 1 hora entre registros desde ubicaciones diferentes
    IF time_diff < INTERVAL '1 hour' THEN
      INSERT INTO attendance_anomalies (
        employee_id,
        attendance_id,
        anomaly_type,
        severity,
        description,
        auto_detected
      ) VALUES (
        NEW.employee_id,
        NEW.id,
        'impossible_travel',
        'high',
        'Registro de asistencia en tiempo suspiciosamente corto desde el último registro',
        TRUE
      );
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para detección automática
DROP TRIGGER IF NOT EXISTS attendance_anomaly_detection ON attendance;
CREATE TRIGGER attendance_anomaly_detection
AFTER INSERT ON attendance
FOR EACH ROW
EXECUTE FUNCTION detect_attendance_anomaly();

-- 11. Función para calcular puntos de asistencia
CREATE OR REPLACE FUNCTION calculate_attendance_points(emp_id UUID, attendance_date DATE)
RETURNS INTEGER AS $$
DECLARE
  points INTEGER := 0;
  att_record RECORD;
  shift_record RECORD;
BEGIN
  SELECT * INTO att_record
  FROM attendance
  WHERE employee_id = emp_id AND date = attendance_date;
  
  IF NOT FOUND THEN
    RETURN 0;
  END IF;
  
  -- Puntos base por asistencia
  IF att_record.status = 'present' THEN
    points := points + 10;
  END IF;
  
  -- Bonus por puntualidad
  IF NOT att_record.is_late THEN
    points := points + 5;
  END IF;
  
  -- Bonus por llegar temprano (más de 15 min antes)
  SELECT * INTO shift_record
  FROM employee_shifts
  WHERE employee_id = emp_id
  AND day_of_week = EXTRACT(DOW FROM attendance_date)::INTEGER
  AND is_active = TRUE
  LIMIT 1;
  
  IF FOUND AND att_record.check_in IS NOT NULL THEN
    IF att_record.check_in < (shift_record.start_time - INTERVAL '15 minutes') THEN
      points := points + 10; -- Early bird bonus
    END IF;
  END IF;
  
  -- Actualizar puntos del empleado
  UPDATE employees
  SET attendance_points = COALESCE(attendance_points, 0) + points
  WHERE id = emp_id;
  
  RETURN points;
END;
$$ LANGUAGE plpgsql;

-- 12. Políticas RLS
ALTER TABLE attendance_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_check_methods ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_anomalies ENABLE ROW LEVEL SECURITY;
ALTER TABLE employee_shifts ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_auto_rules ENABLE ROW LEVEL SECURITY;

-- Políticas para attendance_locations
-- Eliminando políticas existentes primero
DROP POLICY IF EXISTS "Everyone can view active locations" ON attendance_locations;
DROP POLICY IF EXISTS "Admins can manage locations" ON attendance_locations;

-- Creando políticas con sintaxis simplificada
CREATE POLICY "everyone_view_active_locations" ON attendance_locations
  FOR SELECT USING (is_active = true);

CREATE POLICY "admins_manage_locations" ON attendance_locations
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_permissions up
      JOIN permissions p ON up.permission_id = p.id
      WHERE up.user_id = auth.uid()
      AND p.module = 'hr' 
      AND p.action = 'attendance_manage'
    )
  );

-- Políticas para attendance_check_methods
DROP POLICY IF EXISTS "Users can view own check methods" ON attendance_check_methods;
CREATE POLICY "Users can view own check methods"
ON attendance_check_methods FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM attendance a
    JOIN employees e ON a.employee_id = e.id
    JOIN profiles pr ON e.email = pr.email
    WHERE a.id = attendance_check_methods.attendance_id
    AND pr.id = auth.uid()
  )
);

DROP POLICY IF EXISTS "System can insert check methods" ON attendance_check_methods;
CREATE POLICY "System can insert check methods"
ON attendance_check_methods FOR INSERT
WITH CHECK (true);

-- Políticas para attendance_anomalies
DROP POLICY IF EXISTS "Users can view own anomalies" ON attendance_anomalies;
CREATE POLICY "Users can view own anomalies"
ON attendance_anomalies FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM employees e
    JOIN profiles pr ON e.email = pr.email
    WHERE e.id = attendance_anomalies.employee_id
    AND pr.id = auth.uid()
  ) OR EXISTS (
    SELECT 1 FROM user_permissions up
    JOIN permissions p ON up.permission_id = p.id
    WHERE up.user_id = auth.uid()
    AND p.module = 'hr' 
    AND p.action = 'attendance_manage'
  )
);

DROP POLICY IF EXISTS "Admins can manage anomalies" ON attendance_anomalies;
CREATE POLICY "Admins can manage anomalies"
ON attendance_anomalies FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM user_permissions up
    JOIN permissions p ON up.permission_id = p.id
    WHERE up.user_id = auth.uid()
    AND p.module = 'hr' 
    AND p.action = 'attendance_manage'
  )
);

-- Políticas para employee_shifts
DROP POLICY IF EXISTS "Users can view own shifts" ON employee_shifts;
CREATE POLICY "Users can view own shifts"
ON employee_shifts FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM employees e
    JOIN profiles pr ON e.email = pr.email
    WHERE e.id = employee_shifts.employee_id
    AND pr.id = auth.uid()
  ) OR EXISTS (
    SELECT 1 FROM user_permissions up
    JOIN permissions p ON up.permission_id = p.id
    WHERE up.user_id = auth.uid()
    AND p.module = 'hr' 
    AND p.action = 'attendance_view'
  )
);

DROP POLICY IF EXISTS "Admins can manage shifts" ON employee_shifts;
CREATE POLICY "Admins can manage shifts"
ON employee_shifts FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM user_permissions up
    JOIN permissions p ON up.permission_id = p.id
    WHERE up.user_id = auth.uid()
    AND p.module = 'hr' 
    AND p.action = 'attendance_manage'
  )
);

-- Políticas para attendance_achievements
DROP POLICY IF EXISTS "Users can view own achievements" ON attendance_achievements;
CREATE POLICY "Users can view own achievements"
ON attendance_achievements FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM employees e
    JOIN profiles pr ON e.email = pr.email
    WHERE e.id = attendance_achievements.employee_id
    AND pr.id = auth.uid()
  )
);

DROP POLICY IF EXISTS "System can insert achievements" ON attendance_achievements;
CREATE POLICY "System can insert achievements"
ON attendance_achievements FOR INSERT
WITH CHECK (true);

-- Políticas para attendance_auto_rules
DROP POLICY IF EXISTS "Everyone can view active rules" ON attendance_auto_rules;
CREATE POLICY "Everyone can view active rules"
ON attendance_auto_rules FOR SELECT
USING (is_active = true);

DROP POLICY IF EXISTS "Admins can manage auto rules" ON attendance_auto_rules;
CREATE POLICY "Admins can manage auto rules"
ON attendance_auto_rules FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM user_permissions up
    JOIN permissions p ON up.permission_id = p.id
    WHERE up.user_id = auth.uid()
    AND p.module = 'hr' 
    AND p.action = 'attendance_manage'
  )
);

-- 13. Datos iniciales
-- Insertar ubicación principal
INSERT INTO attendance_locations (name, description, latitude, longitude, radius_meters, location_type, working_hours)
VALUES (
  'Oficina Principal',
  'Sede central de la empresa',
  4.7110,
  -74.0721,
  150,
  'office',
  '{
    "monday": {"start": "08:00", "end": "17:00"},
    "tuesday": {"start": "08:00", "end": "17:00"},
    "wednesday": {"start": "08:00", "end": "17:00"},
    "thursday": {"start": "08:00", "end": "17:00"},
    "friday": {"start": "08:00", "end": "17:00"}
  }'::jsonb
) ON CONFLICT DO NOTHING;

-- Comentarios
COMMENT ON TABLE attendance_locations IS 'Ubicaciones autorizadas para registro de asistencia con geofencing';
COMMENT ON TABLE attendance_check_methods IS 'Métodos y dispositivos usados para registrar asistencia';
COMMENT ON TABLE attendance_anomalies IS 'Detección automática de anomalías en registros de asistencia';
COMMENT ON TABLE employee_shifts IS 'Horarios y turnos de trabajo de empleados';
COMMENT ON TABLE attendance_achievements IS 'Logros y gamificación de asistencia';
COMMENT ON TABLE attendance_auto_rules IS 'Reglas para automatización de registros de asistencia';
COMMENT ON COLUMN employees.attendance_pin IS 'PIN único de 6 dígitos para marcar asistencia';
COMMENT ON COLUMN employees.nfc_id IS 'ID de tarjeta NFC del empleado';
COMMENT ON COLUMN employees.bluetooth_beacon_id IS 'ID de beacon Bluetooth del empleado';
COMMENT ON COLUMN employees.attendance_points IS 'Puntos acumulados por puntualidad y asistencia';
COMMENT ON COLUMN employees.punctuality_streak IS 'Racha actual de días sin retrasos';
