-- Upgrade del Sistema de Asistencia Revolucionario
-- Compatible con estructura existente

-- 1. Agregar nuevos campos a employees (solo si no existen)
DO $$
BEGIN
  -- Verificar y agregar columnas faltantes
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'employees' AND column_name = 'attendance_pin') THEN
    ALTER TABLE employees ADD COLUMN attendance_pin TEXT;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'employees' AND column_name = 'pin_generated_at') THEN
    ALTER TABLE employees ADD COLUMN pin_generated_at TIMESTAMP WITH TIME ZONE;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'employees' AND column_name = 'nfc_id') THEN
    ALTER TABLE employees ADD COLUMN nfc_id TEXT UNIQUE;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'employees' AND column_name = 'bluetooth_beacon_id') THEN
    ALTER TABLE employees ADD COLUMN bluetooth_beacon_id TEXT UNIQUE;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'employees' AND column_name = 'face_id_enabled') THEN
    ALTER TABLE employees ADD COLUMN face_id_enabled BOOLEAN DEFAULT FALSE;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'employees' AND column_name = 'fingerprint_enabled') THEN
    ALTER TABLE employees ADD COLUMN fingerprint_enabled BOOLEAN DEFAULT FALSE;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'employees' AND column_name = 'preferred_method') THEN
    ALTER TABLE employees ADD COLUMN preferred_method TEXT DEFAULT 'pin';
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'employees' AND column_name = 'attendance_points') THEN
    ALTER TABLE employees ADD COLUMN attendance_points INTEGER DEFAULT 0;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'employees' AND column_name = 'punctuality_streak') THEN
    ALTER TABLE employees ADD COLUMN punctuality_streak INTEGER DEFAULT 0;
  END IF;
END $$;

-- 2. Crear/actualizar tablas solo si no existen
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
  reviewed BOOLEAN DEFAULT FALSE,
  resolution_notes TEXT,
  auto_detected BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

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
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(employee_id, day_of_week, effective_from)
);

CREATE TABLE IF NOT EXISTS attendance_achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
  achievement_type TEXT CHECK (achievement_type IN (
    'perfect_week', 'perfect_month', 'early_bird', 'punctuality_champion',
    'never_late', 'full_year', 'team_player', 'overtime_hero'
  )),
  achievement_name TEXT NOT NULL,
  achievement_description TEXT,
  points_awarded INTEGER DEFAULT 0,
  earned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS attendance_automation_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  rule_type TEXT CHECK (rule_type IN ('auto_check_in', 'auto_check_out', 'auto_justify')),
  conditions JSONB NOT NULL,
  actions JSONB NOT NULL,
  priority INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Habilitar RLS en todas las tablas
ALTER TABLE attendance_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_check_methods ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_anomalies ENABLE ROW LEVEL SECURITY;
ALTER TABLE employee_shifts ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_automation_rules ENABLE ROW LEVEL SECURITY;

-- 4. Crear políticas RLS simples
DO $$
BEGIN
  -- Policies para attendance_locations
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'attendance_locations' AND policyname = 'attendance_locations_read') THEN
    CREATE POLICY attendance_locations_read ON attendance_locations FOR SELECT USING (true);
  END IF;

  -- Policies para attendance_check_methods
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'attendance_check_methods' AND policyname = 'attendance_check_methods_read') THEN
    CREATE POLICY attendance_check_methods_read ON attendance_check_methods FOR SELECT USING (true);
  END IF;

  -- Policies para attendance_anomalies
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'attendance_anomalies' AND policyname = 'attendance_anomalies_read') THEN
    CREATE POLICY attendance_anomalies_read ON attendance_anomalies FOR SELECT USING (true);
  END IF;

  -- Policies para employee_shifts
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'employee_shifts' AND policyname = 'employee_shifts_read') THEN
    CREATE POLICY employee_shifts_read ON employee_shifts FOR SELECT USING (true);
  END IF;

  -- Policies para attendance_achievements
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'attendance_achievements' AND policyname = 'attendance_achievements_read') THEN
    CREATE POLICY attendance_achievements_read ON attendance_achievements FOR SELECT USING (true);
  END IF;

  -- Policies para attendance_automation_rules
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'attendance_automation_rules' AND policyname = 'attendance_automation_rules_read') THEN
    CREATE POLICY attendance_automation_rules_read ON attendance_automation_rules FOR SELECT USING (true);
  END IF;
END $$;

-- 5. Crear índices para mejorar performance
CREATE INDEX IF NOT EXISTS idx_attendance_check_methods_attendance ON attendance_check_methods(attendance_id);
CREATE INDEX IF NOT EXISTS idx_attendance_check_methods_location ON attendance_check_methods(location_id);
CREATE INDEX IF NOT EXISTS idx_attendance_anomalies_employee ON attendance_anomalies(employee_id);
CREATE INDEX IF NOT EXISTS idx_attendance_anomalies_reviewed ON attendance_anomalies(reviewed);
CREATE INDEX IF NOT EXISTS idx_employee_shifts_employee ON employee_shifts(employee_id);
CREATE INDEX IF NOT EXISTS idx_attendance_achievements_employee ON attendance_achievements(employee_id);
CREATE INDEX IF NOT EXISTS idx_attendance_automation_rules_active ON attendance_automation_rules(is_active);

-- 6. Actualizar timestamp en updates
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_attendance_locations_updated_at') THEN
    CREATE TRIGGER update_attendance_locations_updated_at
      BEFORE UPDATE ON attendance_locations
      FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_employee_shifts_updated_at') THEN
    CREATE TRIGGER update_employee_shifts_updated_at
      BEFORE UPDATE ON employee_shifts
      FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_attendance_automation_rules_updated_at') THEN
    CREATE TRIGGER update_attendance_automation_rules_updated_at
      BEFORE UPDATE ON attendance_automation_rules
      FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;
