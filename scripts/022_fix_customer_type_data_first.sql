-- Primero actualizar los datos existentes que tienen valores no válidos
-- Convertir valores antiguos a los nuevos valores aceptados

-- Actualizar 'natural' a 'individual'
UPDATE customers SET customer_type = 'individual' WHERE customer_type = 'natural';

-- Actualizar 'empresa' a 'business' 
UPDATE customers SET customer_type = 'business' WHERE customer_type = 'empresa';

-- Actualizar 'person' a 'individual'
UPDATE customers SET customer_type = 'individual' WHERE customer_type = 'person';

-- Actualizar 'company' a 'business'
UPDATE customers SET customer_type = 'business' WHERE customer_type = 'company';

-- Actualizar valores nulos o vacíos a 'individual' por defecto
UPDATE customers SET customer_type = 'individual' WHERE customer_type IS NULL OR customer_type = '';

-- Actualizar cualquier otro valor no válido a 'individual'
UPDATE customers SET customer_type = 'individual' WHERE customer_type NOT IN ('individual', 'business');

-- Ahora sí, eliminar el constraint antiguo y crear el nuevo
ALTER TABLE customers DROP CONSTRAINT IF EXISTS customers_customer_type_check;

-- Crear el nuevo constraint con los valores correctos
ALTER TABLE customers ADD CONSTRAINT customers_customer_type_check 
  CHECK (customer_type IN ('individual', 'business'));
