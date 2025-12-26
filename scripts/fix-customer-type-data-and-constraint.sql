-- Paso 1: Ver qué valores existen actualmente en la tabla
SELECT DISTINCT customer_type FROM customers;

-- Paso 2: Eliminar temporalmente el constraint viejo
ALTER TABLE customers DROP CONSTRAINT IF EXISTS customers_customer_type_check;

-- Paso 3: Actualizar todos los registros existentes a valores válidos
-- Convertir cualquier valor que no sea 'individual' o 'company' a 'individual' por defecto
UPDATE customers 
SET customer_type = CASE 
  WHEN LOWER(customer_type) IN ('empresa', 'company', 'business', 'corporativo') THEN 'company'
  WHEN LOWER(customer_type) IN ('individual', 'persona', 'personal', 'particular') THEN 'individual'
  ELSE 'individual' -- valor por defecto
END
WHERE customer_type IS NOT NULL;

-- Paso 4: Establecer un valor por defecto para registros sin customer_type
UPDATE customers 
SET customer_type = 'individual'
WHERE customer_type IS NULL;

-- Paso 5: Crear el nuevo constraint que acepta 'individual' y 'company'
ALTER TABLE customers
ADD CONSTRAINT customers_customer_type_check 
CHECK (customer_type IN ('individual', 'company'));

-- Verificar que todo está correcto
SELECT customer_type, COUNT(*) as count 
FROM customers 
GROUP BY customer_type;
