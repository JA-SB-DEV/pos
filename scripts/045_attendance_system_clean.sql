-- Script limpio del sistema de asistencia revolucionario
-- Este script es seguro de ejecutar múltiples veces

-- 1. Agregar columnas necesarias a employees (solo si no existen)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'employees' AND column_name = 'attendance_pin') THEN
        ALTER TABLE employees ADD COLUMN attendance_pin VARCHAR(6);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'employees' AND column_name = 'attendance_points') THEN
        ALTER TABLE employees ADD COLUMN attendance_points INTEGER DEFAULT 0;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'employees' AND column_name = 'attendance_streak') THEN
        ALTER TABLE employees ADD COLUMN attendance_streak INTEGER DEFAULT 0;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'employees' AND column_name = 'nfc_tag_id') THEN
        ALTER TABLE employees ADD COLUMN nfc_tag_id VARCHAR(50);
    END IF;
END $$;

-- 2. Crear tabla de ubicaciones autorizadas
CREATE TABLE IF NOT EXISTS attendance_locations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    address TEXT,
    latitude NUMERIC(10, 8) NOT NULL,
    longitude NUMERIC(11, 8) NOT NULL,
    radius_meters INTEGER DEFAULT 100,
    location_type VARCHAR(50) DEFAULT 'office',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Crear tabla de turnos de trabajo
CREATE TABLE IF NOT EXISTS attendance_shifts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
    day_of_week INTEGER CHECK (day_of_week BETWEEN 0 AND 6),
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    break_duration_minutes INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Crear tabla de logros/achievements
CREATE TABLE IF NOT EXISTS attendance_achievements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
    achievement_type VARCHAR(50) NOT NULL,
    achievement_date DATE DEFAULT CURRENT_DATE,
    points_awarded INTEGER DEFAULT 0,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Crear tabla de anomalías detectadas
CREATE TABLE IF NOT EXISTS attendance_anomalies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    attendance_id UUID REFERENCES attendance(id) ON DELETE CASCADE,
    employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
    anomaly_type VARCHAR(50) NOT NULL,
    severity VARCHAR(20) DEFAULT 'low',
    description TEXT,
    resolution_status VARCHAR(20) DEFAULT 'pending',
    resolved_by UUID REFERENCES profiles(id),
    resolved_at TIMESTAMP WITH TIME ZONE,
    resolution_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. Crear tabla de reglas de automatización
CREATE TABLE IF NOT EXISTS attendance_auto_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rule_name VARCHAR(100) NOT NULL,
    rule_type VARCHAR(50) NOT NULL,
    conditions JSONB NOT NULL,
    actions JSONB NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. Crear índices para mejor performance
CREATE INDEX IF NOT EXISTS idx_attendance_employee_date ON attendance(employee_id, check_in_time);
CREATE INDEX IF NOT EXISTS idx_attendance_locations_active ON attendance_locations(is_active);
CREATE INDEX IF NOT EXISTS idx_attendance_shifts_employee ON attendance_shifts(employee_id);
CREATE INDEX IF NOT EXISTS idx_attendance_achievements_employee ON attendance_achievements(employee_id);
CREATE INDEX IF NOT EXISTS idx_attendance_anomalies_status ON attendance_anomalies(resolution_status);

-- 8. Habilitar RLS en las nuevas tablas
ALTER TABLE attendance_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_shifts ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_anomalies ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_auto_rules ENABLE ROW LEVEL SECURITY;

-- 9. Crear políticas RLS simples (todos pueden leer, solo admins pueden modificar)
DROP POLICY IF EXISTS "allow_read_locations" ON attendance_locations;
CREATE POLICY "allow_read_locations" ON attendance_locations FOR SELECT USING (true);

DROP POLICY IF EXISTS "allow_read_shifts" ON attendance_shifts;
CREATE POLICY "allow_read_shifts" ON attendance_shifts FOR SELECT USING (true);

DROP POLICY IF EXISTS "allow_read_achievements" ON attendance_achievements;
CREATE POLICY "allow_read_achievements" ON attendance_achievements FOR SELECT USING (true);

DROP POLICY IF EXISTS "allow_read_anomalies" ON attendance_anomalies;
CREATE POLICY "allow_read_anomalies" ON attendance_anomalies FOR SELECT USING (true);

DROP POLICY IF EXISTS "allow_read_auto_rules" ON attendance_auto_rules;
CREATE POLICY "allow_read_auto_rules" ON attendance_auto_rules FOR SELECT USING (true);

-- 10. Función para generar PIN único de 6 dígitos
CREATE OR REPLACE FUNCTION generate_attendance_pin()
RETURNS VARCHAR(6) AS $$
DECLARE
    new_pin VARCHAR(6);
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

-- 11. Generar PINs para empleados existentes que no tengan
UPDATE employees 
SET attendance_pin = generate_attendance_pin()
WHERE attendance_pin IS NULL;
