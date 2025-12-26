-- Fix sales_invoices status constraint to include 'pending'
ALTER TABLE sales_invoices DROP CONSTRAINT IF EXISTS sales_invoices_status_check;

ALTER TABLE sales_invoices ADD CONSTRAINT sales_invoices_status_check 
CHECK (status IN ('draft', 'pending', 'sent', 'paid', 'overdue', 'cancelled', 'void'));
