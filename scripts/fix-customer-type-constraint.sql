-- Eliminar el constraint existente si existe y crear uno nuevo que acepte los valores correctos
ALTER TABLE customers DROP CONSTRAINT IF EXISTS customers_customer_type_check;

-- Agregar el constraint correcto que acepta 'individual' y 'company'
ALTER TABLE customers ADD CONSTRAINT customers_customer_type_check 
  CHECK (customer_type IN ('individual', 'company'));

-- Actualizar cualquier valor existente que no cumpla con el constraint
UPDATE customers 
SET customer_type = CASE 
  WHEN customer_type ILIKE '%empresa%' OR customer_type ILIKE '%company%' THEN 'company'
  WHEN customer_type ILIKE '%individual%' OR customer_type ILIKE '%persona%' THEN 'individual'
  ELSE 'individual'
END
WHERE customer_type NOT IN ('individual', 'company');
