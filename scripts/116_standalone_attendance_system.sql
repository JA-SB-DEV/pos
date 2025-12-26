-- Sistema de Asistencia Standalone (Independiente de Nómina)
-- Diseñado para ser robusto, simple y sin dependencias complejas

-- 1. Tabla de Configuración de Asistencia
CREATE TABLE IF NOT EXISTS attendance_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_latitude NUMERIC(10, 8),
  company_longitude NUMERIC(11, 8),
  allowed_radius_meters INTEGER DEFAULT 100,
  late_tolerance_minutes INTEGER DEFAULT 15,
  working_days JSONB DEFAULT '["1","2","3","4","5"]'::jsonb, -- Lunes a Viernes
  default_start_time TIME DEFAULT '08:00',
  default_end_time TIME DEFAULT '17:00',
  is_active BOOLEAN DEFAULT TRUE,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insertar configuración por defecto si no existe
INSERT INTO attendance_config (company_latitude, company_longitude, allowed_radius_meters)
SELECT 4.7110, -74.0721, 150
WHERE NOT EXISTS (SELECT 1 FROM attendance_config);

-- 2. Tabla de Turnos (Horarios esperados)
CREATE TABLE IF NOT EXISTS attendance_shifts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  break_duration_minutes INTEGER DEFAULT 60,
  is_default BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insertar turno por defecto
INSERT INTO attendance_shifts (name, start_time, end_time, is_default)
VALUES ('Turno General', '08:00', '17:00', TRUE)
ON CONFLICT DO NOTHING;

-- 3. Tabla de Asignación de Turnos a Empleados
-- Si un empleado no tiene turno asignado, usa el default
CREATE TABLE IF NOT EXISTS employee_shift_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
  shift_id UUID REFERENCES attendance_shifts(id) ON DELETE CASCADE,
  assigned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(employee_id)
);

-- 4. Tabla Principal de Registros de Asistencia
CREATE TABLE IF NOT EXISTS attendance_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  
  -- Entrada
  check_in TIMESTAMP WITH TIME ZONE,
  check_in_latitude NUMERIC(10, 8),
  check_in_longitude NUMERIC(11, 8),
  check_in_notes TEXT,
  check_in_photo_url TEXT,
  
  -- Salida
  check_out TIMESTAMP WITH TIME ZONE,
  check_out_latitude NUMERIC(10, 8),
  check_out_longitude NUMERIC(11, 8),
  check_out_notes TEXT,
  
  -- Estado y Cálculos
  status TEXT CHECK (status IN ('present', 'absent', 'late', 'excused', 'holiday')),
  worked_hours NUMERIC(5, 2) DEFAULT 0, -- Horas trabajadas reales
  overtime_hours NUMERIC(5, 2) DEFAULT 0, -- Horas extra
  late_minutes INTEGER DEFAULT 0, -- Minutos de retraso
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  UNIQUE(employee_id, date)
);

-- 5. Habilitar RLS
ALTER TABLE attendance_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_shifts ENABLE ROW LEVEL SECURITY;
ALTER TABLE employee_shift_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_records ENABLE ROW LEVEL SECURITY;

-- Políticas de Seguridad

-- Config: Todos pueden ver, solo admin puede editar
CREATE POLICY "view_config_all" ON attendance_config FOR SELECT USING (true);
CREATE POLICY "manage_config_admin" ON attendance_config FOR ALL USING (
  EXISTS (SELECT 1 FROM user_permissions up JOIN permissions p ON up.permission_id = p.id WHERE up.user_id = auth.uid() AND p.module = 'hr')
);

-- Turnos: Todos pueden ver, solo admin puede editar
CREATE POLICY "view_shifts_all" ON attendance_shifts FOR SELECT USING (true);
CREATE POLICY "manage_shifts_admin" ON attendance_shifts FOR ALL USING (
  EXISTS (SELECT 1 FROM user_permissions up JOIN permissions p ON up.permission_id = p.id WHERE up.user_id = auth.uid() AND p.module = 'hr')
);

-- Asignaciones: Ver propias o admin
CREATE POLICY "view_assignments_own" ON employee_shift_assignments FOR SELECT USING (
  auth.uid() IN (SELECT p.id FROM profiles p JOIN employees e ON p.email = e.email WHERE e.id = employee_shift_assignments.employee_id)
  OR
  EXISTS (SELECT 1 FROM user_permissions up JOIN permissions p ON up.permission_id = p.id WHERE up.user_id = auth.uid() AND p.module = 'hr')
);

-- Registros: Ver propios, Insertar propios, Admin gestiona todo
CREATE POLICY "view_records_own" ON attendance_records FOR SELECT USING (
  auth.uid() IN (SELECT p.id FROM profiles p JOIN employees e ON p.email = e.email WHERE e.id = attendance_records.employee_id)
  OR
  EXISTS (SELECT 1 FROM user_permissions up JOIN permissions p ON up.permission_id = p.id WHERE up.user_id = auth.uid() AND p.module = 'hr')
);

CREATE POLICY "insert_records_own" ON attendance_records FOR INSERT WITH CHECK (
  auth.uid() IN (SELECT p.id FROM profiles p JOIN employees e ON p.email = e.email WHERE e.id = attendance_records.employee_id)
);

CREATE POLICY "update_records_own" ON attendance_records FOR UPDATE USING (
  auth.uid() IN (SELECT p.id FROM profiles p JOIN employees e ON p.email = e.email WHERE e.id = attendance_records.employee_id)
  OR
  EXISTS (SELECT 1 FROM user_permissions up JOIN permissions p ON up.permission_id = p.id WHERE up.user_id = auth.uid() AND p.module = 'hr')
);

-- Índices
CREATE INDEX idx_attendance_date ON attendance_records(date);
CREATE INDEX idx_attendance_employee ON attendance_records(employee_id);
