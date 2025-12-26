-- Corregir el constraint de payroll.status
-- El constraint actual no acepta "pending", solo acepta "paid" y "cancelled"

-- Primero eliminar el constraint antiguo
ALTER TABLE payroll DROP CONSTRAINT IF EXISTS payroll_status_check;

-- Actualizar registros existentes que tengan valores incorrectos
UPDATE payroll 
SET status = 'draft' 
WHERE status = 'pending';

-- Crear el nuevo constraint con todos los valores válidos
ALTER TABLE payroll 
ADD CONSTRAINT payroll_status_check 
CHECK (status IN ('draft', 'paid', 'cancelled', 'processed'));

-- Comentario explicativo
COMMENT ON COLUMN payroll.status IS 'Estado de la nómina: draft (borrador), paid (pagado), cancelled (cancelado), processed (procesado)';
