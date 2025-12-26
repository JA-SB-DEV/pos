-- Arreglar constraint de employment_type en employees
ALTER TABLE employees DROP CONSTRAINT IF EXISTS employees_employment_type_check;
ALTER TABLE employees ADD CONSTRAINT employees_employment_type_check 
  CHECK (employment_type IN ('full_time', 'part_time', 'contract', 'temporary', 'intern'));

-- Arreglar constraint de payment_method en payroll
ALTER TABLE payroll DROP CONSTRAINT IF EXISTS payroll_payment_method_check;
ALTER TABLE payroll ADD CONSTRAINT payroll_payment_method_check 
  CHECK (payment_method IN ('cash', 'bank_transfer', 'check', 'direct_deposit'));

-- Verificar que no haya datos que violen los nuevos constraints
-- y actualizar si es necesario

-- Actualizar employment_type si hay valores no válidos
UPDATE employees 
SET employment_type = 'full_time' 
WHERE employment_type NOT IN ('full_time', 'part_time', 'contract', 'temporary', 'intern');

-- Actualizar payment_method en payroll si hay valores no válidos
UPDATE payroll 
SET payment_method = 'bank_transfer' 
WHERE payment_method NOT IN ('cash', 'bank_transfer', 'check', 'direct_deposit');
