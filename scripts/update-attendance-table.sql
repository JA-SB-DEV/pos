-- Agregar campos adicionales para justificación de ausencias
ALTER TABLE attendance 
ADD COLUMN IF NOT EXISTS justification TEXT,
ADD COLUMN IF NOT EXISTS attachment_url TEXT,
ADD COLUMN IF NOT EXISTS location_latitude DECIMAL(10, 8),
ADD COLUMN IF NOT EXISTS location_longitude DECIMAL(11, 8),
ADD COLUMN IF NOT EXISTS is_late BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS minutes_late INTEGER DEFAULT 0;

-- Crear índices para mejorar performance
CREATE INDEX IF NOT EXISTS idx_attendance_employee_date ON attendance(employee_id, date);
CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance(date);
CREATE INDEX IF NOT EXISTS idx_attendance_status ON attendance(status);

-- Actualizar comentarios
COMMENT ON COLUMN attendance.justification IS 'Justificación de ausencias o retrasos';
COMMENT ON COLUMN attendance.attachment_url IS 'URL del documento adjunto de justificación';
COMMENT ON COLUMN attendance.location_latitude IS 'Latitud del registro de asistencia';
COMMENT ON COLUMN attendance.location_longitude IS 'Longitud del registro de asistencia';
