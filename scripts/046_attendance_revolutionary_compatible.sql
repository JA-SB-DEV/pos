-- Script compatible con el esquema existente de attendance
-- Este script NO modifica la tabla attendance existente

-- 1. Agregar columnas necesarias a employees (solo si no existen)
DO $$
BEGIN
    -- Verificar y agregar attendance_pin
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'employees' AND column_name = 'attendance_pin') THEN
        ALTER TABLE employees ADD COLUMN attendance_pin VARCHAR(6);
    END IF;
    
    -- Verificar y agregar pin_generated_at (ya existe según el schema)
    -- Verificar y agregar nfc_id (ya existe según el schema)
    -- Verificar y agregar bluetooth_beacon_id (ya existe según el schema)
    -- Verificar y agregar preferred_method (ya existe según el schema)
    -- Verificar y agregar attendance_points (ya existe según el schema)
    -- Verificar y agregar punctuality_streak (ya existe según el schema)
    
END $$;

-- 2. Las tablas attendance_locations, attendance_shifts, attendance_achievements,
--    attendance_anomalies, attendance_automation_rules YA EXISTEN según el schema
--    Solo verificamos que tengan las columnas correctas

-- 3. Crear índices para mejor performance (IF NOT EXISTS evita errores)
CREATE INDEX IF NOT EXISTS idx_attendance_employee_date ON attendance(employee_id, date);
CREATE INDEX IF NOT EXISTS idx_attendance_check_in ON attendance(check_in);
CREATE INDEX IF NOT EXISTS idx_attendance_status ON attendance(status);

-- 4. Eliminar funciones existentes antes de crearlas con nuevos tipos de retorno
DROP FUNCTION IF EXISTS generate_attendance_pin();
DROP FUNCTION IF EXISTS calculate_attendance_points(UUID, DATE);
DROP FUNCTION IF EXISTS trigger_calculate_attendance_points();

-- Función para generar PIN único de 6 dígitos
CREATE FUNCTION generate_attendance_pin()
RETURNS VARCHAR(6) AS $$
DECLARE
    new_pin VARCHAR(6);
    pin_exists BOOLEAN;
BEGIN
    LOOP
        -- Generar PIN aleatorio de 6 dígitos
        new_pin := LPAD(FLOOR(RANDOM() * 1000000)::TEXT, 6, '0');
        -- Verificar si ya existe
        SELECT EXISTS(SELECT 1 FROM employees WHERE attendance_pin = new_pin) INTO pin_exists;
        EXIT WHEN NOT pin_exists;
    END LOOP;
    RETURN new_pin;
END;
$$ LANGUAGE plpgsql;

-- 5. Generar PINs para empleados existentes que no tengan
UPDATE employees 
SET attendance_pin = generate_attendance_pin(),
    pin_generated_at = NOW()
WHERE attendance_pin IS NULL AND status = 'active';

-- 6. Función para calcular puntos de asistencia
CREATE FUNCTION calculate_attendance_points(emp_id UUID, attendance_date DATE)
RETURNS INTEGER AS $$
DECLARE
    points INTEGER := 0;
    was_on_time BOOLEAN;
BEGIN
    -- Verificar si llegó a tiempo
    SELECT NOT is_late INTO was_on_time
    FROM attendance
    WHERE employee_id = emp_id AND date = attendance_date;
    
    IF was_on_time THEN
        points := points + 10; -- 10 puntos por llegar a tiempo
    END IF;
    
    -- Actualizar puntos del empleado
    UPDATE employees
    SET attendance_points = COALESCE(attendance_points, 0) + points
    WHERE id = emp_id;
    
    RETURN points;
END;
$$ LANGUAGE plpgsql;

-- 7. Trigger para calcular puntos automáticamente
CREATE FUNCTION trigger_calculate_attendance_points()
RETURNS TRIGGER AS $$
BEGIN
    -- Solo calcular puntos para check-in
    IF NEW.check_in IS NOT NULL AND OLD.check_in IS NULL THEN
        PERFORM calculate_attendance_points(NEW.employee_id, NEW.date);
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS attendance_points_trigger ON attendance;
CREATE TRIGGER attendance_points_trigger
    AFTER INSERT OR UPDATE ON attendance
    FOR EACH ROW
    EXECUTE FUNCTION trigger_calculate_attendance_points();

-- 8. Vista para estadísticas de asistencia por empleado
CREATE OR REPLACE VIEW attendance_employee_stats AS
SELECT 
    e.id as employee_id,
    e.first_name || ' ' || e.last_name as employee_name,
    e.attendance_points,
    e.punctuality_streak,
    COUNT(a.id) as total_attendances,
    SUM(CASE WHEN a.is_late = false THEN 1 ELSE 0 END) as on_time_count,
    SUM(CASE WHEN a.is_late = true THEN 1 ELSE 0 END) as late_count,
    ROUND(
        (SUM(CASE WHEN a.is_late = false THEN 1 ELSE 0 END)::NUMERIC / 
         NULLIF(COUNT(a.id), 0) * 100), 2
    ) as punctuality_rate
FROM employees e
LEFT JOIN attendance a ON e.id = a.employee_id
WHERE e.status = 'active'
GROUP BY e.id, e.first_name, e.last_name, e.attendance_points, e.punctuality_streak;
