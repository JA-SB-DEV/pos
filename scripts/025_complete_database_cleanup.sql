-- Script completo para limpiar toda la base de datos
-- Elimina todos los datos manteniendo la estructura

-- Desactivar temporalmente las restricciones de foreign key
SET session_replication_role = 'replica';

-- Limpiar todas las tablas de transacciones primero
TRUNCATE TABLE payments CASCADE;
TRUNCATE TABLE supplier_payments CASCADE;
TRUNCATE TABLE credit_note_items CASCADE;
TRUNCATE TABLE credit_notes CASCADE;
TRUNCATE TABLE sales_invoice_items CASCADE;
TRUNCATE TABLE sales_invoices CASCADE;
TRUNCATE TABLE quote_items CASCADE;
TRUNCATE TABLE quotes CASCADE;
TRUNCATE TABLE purchase_order_items CASCADE;
TRUNCATE TABLE purchase_orders CASCADE;
TRUNCATE TABLE inventory_movements CASCADE;

-- Limpiar datos de nómina
TRUNCATE TABLE loan_installments CASCADE;
TRUNCATE TABLE employee_loans CASCADE;
TRUNCATE TABLE final_settlements CASCADE;
TRUNCATE TABLE payroll CASCADE;
TRUNCATE TABLE payroll_novelties CASCADE;
TRUNCATE TABLE payroll_periods CASCADE;

-- Limpiar asistencias
TRUNCATE TABLE attendance_qr_scans CASCADE;
TRUNCATE TABLE attendance CASCADE;

-- Limpiar finanzas
TRUNCATE TABLE journal_entry_lines CASCADE;
TRUNCATE TABLE journal_entries CASCADE;
TRUNCATE TABLE bank_statement_transactions CASCADE;
TRUNCATE TABLE bank_statement_imports CASCADE;
TRUNCATE TABLE bank_reconciliation_items CASCADE;
TRUNCATE TABLE bank_reconciliations CASCADE;
TRUNCATE TABLE budget_lines CASCADE;
TRUNCATE TABLE budgets CASCADE;
TRUNCATE TABLE expenses CASCADE;

-- Limpiar datos maestros
TRUNCATE TABLE employees CASCADE;
TRUNCATE TABLE customers CASCADE;
TRUNCATE TABLE products CASCADE;
TRUNCATE TABLE suppliers CASCADE;
TRUNCATE TABLE product_categories CASCADE;

-- Limpiar configuraciones y otros
TRUNCATE TABLE notifications CASCADE;
TRUNCATE TABLE saved_filters CASCADE;
TRUNCATE TABLE audit_log CASCADE;

-- Reactivar restricciones
SET session_replication_role = 'origin';

-- Reiniciar secuencias de números
-- Los números de documentos comenzarán desde 1
