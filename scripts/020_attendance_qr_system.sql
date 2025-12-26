-- Agregar campos para QR codes y configuración de asistencia
ALTER TABLE employees
ADD COLUMN IF NOT EXISTS qr_code TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS qr_code_generated_at TIMESTAMP WITH TIME ZONE;

-- Crear tabla de configuración de asistencia
CREATE TABLE IF NOT EXISTS attendance_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  setting_key TEXT UNIQUE NOT NULL,
  setting_value TEXT NOT NULL,
  description TEXT,
  updated_by UUID REFERENCES profiles(id),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insertar configuraciones por defecto
INSERT INTO attendance_settings (setting_key, setting_value, description) VALUES
('work_start_time', '08:00', 'Hora de inicio de jornada laboral'),
('work_end_time', '17:00', 'Hora de finalización de jornada laboral'),
('late_threshold_minutes', '15', 'Minutos de tolerancia para considerar retraso'),
('geofence_enabled', 'true', 'Habilitar validación de ubicación'),
('geofence_radius_meters', '100', 'Radio de geofencing en metros'),
('company_latitude', '4.6097102', 'Latitud de la empresa (Bogotá)'),
('company_longitude', '-74.0817500', 'Longitud de la empresa (Bogotá)'),
('qr_scan_enabled', 'true', 'Habilitar escaneo de QR'),
('auto_checkout_enabled', 'false', 'Cerrar asistencia automáticamente al final del día'),
('notify_supervisors_late', 'true', 'Notificar supervisores por retrasos')
ON CONFLICT (setting_key) DO NOTHING;

-- Crear tabla de logs de escaneo QR
CREATE TABLE IF NOT EXISTS attendance_qr_scans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
  attendance_id UUID REFERENCES attendance(id) ON DELETE CASCADE,
  scanned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  scan_type TEXT CHECK (scan_type IN ('check_in', 'check_out')),
  location_latitude NUMERIC(10, 8),
  location_longitude NUMERIC(11, 8),
  device_info TEXT,
  is_valid BOOLEAN DEFAULT true,
  validation_error TEXT
);

-- Habilitar RLS
ALTER TABLE attendance_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_qr_scans ENABLE ROW LEVEL SECURITY;

-- Políticas para attendance_settings
CREATE POLICY "Everyone can view attendance settings"
ON attendance_settings FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Admins can manage attendance settings"
ON attendance_settings FOR ALL
TO authenticated
USING (true);

-- Políticas para attendance_qr_scans
CREATE POLICY "Users can view own QR scans"
ON attendance_qr_scans FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Users can insert QR scans"
ON attendance_qr_scans FOR INSERT
TO authenticated
WITH CHECK (true);

-- Índices para optimizar búsquedas
CREATE INDEX IF NOT EXISTS idx_employees_qr_code ON employees(qr_code);
CREATE INDEX IF NOT EXISTS idx_qr_scans_employee ON attendance_qr_scans(employee_id);
CREATE INDEX IF NOT EXISTS idx_qr_scans_date ON attendance_qr_scans(scanned_at);

-- Comentarios
COMMENT ON TABLE attendance_settings IS 'Configuración del sistema de asistencia';
COMMENT ON TABLE attendance_qr_scans IS 'Registro de escaneos de códigos QR para asistencia';
COMMENT ON COLUMN employees.qr_code IS 'Código QR único del empleado para registro de asistencia';
