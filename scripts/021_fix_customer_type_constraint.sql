-- Script para actualizar el check constraint de customer_type
-- Primero eliminamos el constraint existente y creamos uno nuevo que acepte los valores correctos

-- Eliminar el constraint existente
ALTER TABLE customers DROP CONSTRAINT IF EXISTS customers_customer_type_check;

-- Crear nuevo constraint que acepta los valores usados en la aplicación
ALTER TABLE customers ADD CONSTRAINT customers_customer_type_check 
  CHECK (customer_type IN ('individual', 'business'));

-- Actualizar cualquier registro existente que tenga valores antiguos
UPDATE customers SET customer_type = 'individual' WHERE customer_type = 'natural' OR customer_type = 'person';
UPDATE customers SET customer_type = 'business' WHERE customer_type = 'juridica' OR customer_type = 'company' OR customer_type = 'enterprise';
