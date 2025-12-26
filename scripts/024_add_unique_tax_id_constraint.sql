-- Script para agregar constraint única al tax_id de clientes
-- Primero reasigna foreign keys y elimina duplicados de forma segura

-- PASO 1: Reasignar todas las facturas de clientes duplicados al cliente que vamos a mantener
DO $$
DECLARE
    duplicate_record RECORD;
    keep_customer_id UUID;
BEGIN
    -- Procesar cada tax_id duplicado
    FOR duplicate_record IN 
        SELECT tax_id, COUNT(*) as count
        FROM customers
        WHERE tax_id IS NOT NULL
        GROUP BY tax_id
        HAVING COUNT(*) > 1
    LOOP
        -- Obtener el ID del cliente más antiguo (el que vamos a mantener)
        SELECT id INTO keep_customer_id
        FROM customers
        WHERE tax_id = duplicate_record.tax_id
        ORDER BY created_at ASC
        LIMIT 1;
        
        -- Actualizar sales_invoices
        UPDATE sales_invoices
        SET customer_id = keep_customer_id
        WHERE customer_id IN (
            SELECT id FROM customers 
            WHERE tax_id = duplicate_record.tax_id 
            AND id != keep_customer_id
        );
        
        -- Actualizar quotes
        UPDATE quotes
        SET customer_id = keep_customer_id
        WHERE customer_id IN (
            SELECT id FROM customers 
            WHERE tax_id = duplicate_record.tax_id 
            AND id != keep_customer_id
        );
        
        -- Actualizar payments si existen
        UPDATE payments
        SET customer_id = keep_customer_id
        WHERE customer_id IN (
            SELECT id FROM customers 
            WHERE tax_id = duplicate_record.tax_id 
            AND id != keep_customer_id
        );
        
        -- Eliminar los clientes duplicados
        DELETE FROM customers
        WHERE tax_id = duplicate_record.tax_id 
        AND id != keep_customer_id;
        
    END LOOP;
END $$;

-- PASO 2: Agregar constraint única
ALTER TABLE customers ADD CONSTRAINT customers_tax_id_unique UNIQUE (tax_id);

-- PASO 3: Crear índice para mejor rendimiento
CREATE INDEX IF NOT EXISTS idx_customers_tax_id ON customers(tax_id);
