-- Agregar "credit" como método de pago válido en todas las tablas
-- IMPORTANTE: Primero actualizamos datos que no cumplan con el nuevo constraint

-- Actualizar cualquier método de pago inválido en payments a 'cash'
UPDATE payments 
SET payment_method = 'cash' 
WHERE payment_method NOT IN ('cash', 'bank_transfer', 'check', 'credit_card', 'direct_deposit', 'credit');

-- Actualizar cualquier método de pago inválido en supplier_payments a 'bank_transfer'
UPDATE supplier_payments 
SET payment_method = 'bank_transfer' 
WHERE payment_method NOT IN ('cash', 'bank_transfer', 'check', 'credit_card', 'direct_deposit', 'credit');

-- Actualizar cualquier método de pago inválido en payroll a 'bank_transfer'
UPDATE payroll 
SET payment_method = 'bank_transfer' 
WHERE payment_method NOT IN ('cash', 'bank_transfer', 'check', 'direct_deposit', 'credit');

-- Ahora sí modificamos los constraints

-- Tabla payments (pagos de facturas)
DO $$ 
BEGIN
    -- Eliminar constraint existente si existe
    ALTER TABLE payments DROP CONSTRAINT IF EXISTS payments_payment_method_check;
    
    -- Agregar nuevo constraint con "credit" incluido
    ALTER TABLE payments ADD CONSTRAINT payments_payment_method_check
    CHECK (payment_method IN ('cash', 'bank_transfer', 'check', 'credit_card', 'direct_deposit', 'credit'));
EXCEPTION
    WHEN undefined_table THEN
        NULL; -- La tabla no existe todavía
END $$;

-- Tabla supplier_payments (pagos a proveedores)
DO $$ 
BEGIN
    ALTER TABLE supplier_payments DROP CONSTRAINT IF EXISTS supplier_payments_payment_method_check;
    ALTER TABLE supplier_payments ADD CONSTRAINT supplier_payments_payment_method_check
    CHECK (payment_method IN ('cash', 'bank_transfer', 'check', 'credit_card', 'direct_deposit', 'credit'));
EXCEPTION
    WHEN undefined_table THEN
        NULL;
END $$;

-- Tabla payroll (nómina)
DO $$ 
BEGIN
    ALTER TABLE payroll DROP CONSTRAINT IF EXISTS payroll_payment_method_check;
    ALTER TABLE payroll ADD CONSTRAINT payroll_payment_method_check
    CHECK (payment_method IN ('cash', 'bank_transfer', 'check', 'direct_deposit', 'credit'));
EXCEPTION
    WHEN undefined_table THEN
        NULL;
END $$;
