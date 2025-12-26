-- Update existing invoices/quotes/purchase orders to have COP as default currency
UPDATE sales_invoices 
SET currency_code = 'COP' 
WHERE currency_code IS NULL;

UPDATE quotes 
SET currency_code = 'COP' 
WHERE currency_code IS NULL;

UPDATE purchase_orders 
SET currency_code = 'COP' 
WHERE currency_code IS NULL;

-- Add NOT NULL constraint after setting defaults
ALTER TABLE sales_invoices 
ALTER COLUMN currency_code SET DEFAULT 'COP',
ALTER COLUMN currency_code SET NOT NULL;

ALTER TABLE quotes 
ALTER COLUMN currency_code SET DEFAULT 'COP',
ALTER COLUMN currency_code SET NOT NULL;

ALTER TABLE purchase_orders 
ALTER COLUMN currency_code SET DEFAULT 'COP',
ALTER COLUMN currency_code SET NOT NULL;
