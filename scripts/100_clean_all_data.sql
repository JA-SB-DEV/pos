-- Script para limpiar TODOS los datos de la base de datos
-- ADVERTENCIA: Este script eliminará TODOS los registros pero mantendrá la estructura de las tablas

-- Desactivar temporalmente triggers y constraints
SET session_replication_role = 'replica';

-- Limpiar datos en orden inverso de dependencias

-- 1. Limpiar módulos dependientes (chatbot, CRM, attendance, etc)
TRUNCATE TABLE chatbot_exports CASCADE;
TRUNCATE TABLE chatbot_favorites CASCADE;
TRUNCATE TABLE chatbot_feedback CASCADE;
TRUNCATE TABLE chatbot_reminders CASCADE;
TRUNCATE TABLE chatbot_sentiment_analysis CASCADE;
TRUNCATE TABLE chatbot_usage_stats CASCADE;
TRUNCATE TABLE chatbot_user_settings CASCADE;
TRUNCATE TABLE chatbot_suggestions RESTART IDENTITY CASCADE;
TRUNCATE TABLE chatbot_messages CASCADE;
TRUNCATE TABLE chatbot_conversations CASCADE;

TRUNCATE TABLE crm_campaign_participants CASCADE;
TRUNCATE TABLE crm_campaigns CASCADE;
TRUNCATE TABLE crm_interactions CASCADE;
TRUNCATE TABLE crm_scoring_history CASCADE;
TRUNCATE TABLE crm_scoring_rules CASCADE;
TRUNCATE TABLE crm_tasks CASCADE;
TRUNCATE TABLE crm_opportunities CASCADE;
TRUNCATE TABLE crm_pipeline_stages RESTART IDENTITY CASCADE;

TRUNCATE TABLE attendance_check_methods CASCADE;
TRUNCATE TABLE attendance_achievements CASCADE;
TRUNCATE TABLE attendance_anomalies CASCADE;
TRUNCATE TABLE attendance_automation_rules CASCADE;
TRUNCATE TABLE attendance_locations CASCADE;
TRUNCATE TABLE attendance_qr_scans CASCADE;
TRUNCATE TABLE attendance_settings CASCADE;
TRUNCATE TABLE employee_shifts CASCADE;
TRUNCATE TABLE attendance CASCADE;

-- 2. Limpiar módulo de RR.HH.
TRUNCATE TABLE final_settlements CASCADE;
TRUNCATE TABLE loan_installments CASCADE;
TRUNCATE TABLE employee_loans CASCADE;
TRUNCATE TABLE payroll CASCADE;
TRUNCATE TABLE payroll_novelties CASCADE;
TRUNCATE TABLE payroll_periods CASCADE;
TRUNCATE TABLE time_off_requests CASCADE;
TRUNCATE TABLE employee_documents CASCADE;
TRUNCATE TABLE employee_portal_access CASCADE;

-- 3. Limpiar módulo financiero
TRUNCATE TABLE journal_entry_lines CASCADE;
TRUNCATE TABLE journal_entries CASCADE;
TRUNCATE TABLE bank_statement_transactions CASCADE;
TRUNCATE TABLE bank_statement_imports CASCADE;
TRUNCATE TABLE bank_reconciliation_items CASCADE;
TRUNCATE TABLE bank_reconciliations CASCADE;
TRUNCATE TABLE budget_lines CASCADE;
TRUNCATE TABLE budgets CASCADE;
TRUNCATE TABLE financial_ratios CASCADE;
TRUNCATE TABLE exchange_rates CASCADE;
TRUNCATE TABLE expenses CASCADE;

-- 4. Limpiar módulo de ventas
TRUNCATE TABLE credit_payments CASCADE;
TRUNCATE TABLE credit_installments CASCADE;
TRUNCATE TABLE credit_agreements CASCADE;
TRUNCATE TABLE credit_note_items CASCADE;
TRUNCATE TABLE credit_notes CASCADE;
TRUNCATE TABLE payments CASCADE;
TRUNCATE TABLE sales_invoice_items CASCADE;
TRUNCATE TABLE sales_invoices CASCADE;
TRUNCATE TABLE quote_items CASCADE;
TRUNCATE TABLE quotes CASCADE;

-- 5. Limpiar módulo de compras
TRUNCATE TABLE supplier_payments CASCADE;
TRUNCATE TABLE purchase_order_items CASCADE;
TRUNCATE TABLE purchase_orders CASCADE;

-- 6. Limpiar módulo de inventario
TRUNCATE TABLE inventory_movements CASCADE;

-- 7. Limpiar portales de clientes
TRUNCATE TABLE customer_support_messages CASCADE;
TRUNCATE TABLE customer_support_tickets CASCADE;
TRUNCATE TABLE customer_quote_request_items CASCADE;
TRUNCATE TABLE customer_quote_requests CASCADE;
TRUNCATE TABLE customer_portal_activity CASCADE;
TRUNCATE TABLE customer_portal_access CASCADE;

-- 8. Limpiar datos maestros
TRUNCATE TABLE products CASCADE;
TRUNCATE TABLE product_categories RESTART IDENTITY CASCADE;
TRUNCATE TABLE customers CASCADE;
TRUNCATE TABLE suppliers CASCADE;
TRUNCATE TABLE employees CASCADE;

-- 9. Limpiar configuraciones y referencias
TRUNCATE TABLE notifications CASCADE;
TRUNCATE TABLE audit_log CASCADE;
TRUNCATE TABLE saved_filters CASCADE;
TRUNCATE TABLE print_templates CASCADE;
TRUNCATE TABLE cost_centers CASCADE;
TRUNCATE TABLE accounts CASCADE;
TRUNCATE TABLE approval_rules CASCADE;
TRUNCATE TABLE arl_risk_levels RESTART IDENTITY CASCADE;

-- 10. Limpiar permisos de usuarios
TRUNCATE TABLE user_permissions CASCADE;

-- 11. Limpiar profiles (pero no eliminar la estructura)
TRUNCATE TABLE profiles CASCADE;

-- Reactivar triggers y constraints
SET session_replication_role = 'origin';

-- Mensaje de confirmación
DO $$
BEGIN
  RAISE NOTICE 'Base de datos limpiada exitosamente. Todas las tablas han sido vaciadas pero mantienen su estructura.';
END $$;
