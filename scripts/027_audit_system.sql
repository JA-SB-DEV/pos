-- Sistema de Auditoría Completa
-- Registra automáticamente todos los cambios importantes en la base de datos

-- ============================================
-- FUNCIONES DE AUDITORÍA
-- ============================================

-- Función para auditar cambios en tablas
CREATE OR REPLACE FUNCTION audit_trigger_function()
RETURNS TRIGGER AS $$
DECLARE
    old_data jsonb;
    new_data jsonb;
    user_id_val uuid;
BEGIN
    -- Obtener el user_id del contexto actual
    user_id_val := auth.uid();
    
    -- Preparar los datos según el tipo de operación
    IF (TG_OP = 'DELETE') THEN
        old_data := to_jsonb(OLD);
        new_data := NULL;
        
        INSERT INTO audit_log (
            table_name,
            action,
            record_id,
            old_values,
            new_values,
            user_id,
            created_at
        ) VALUES (
            TG_TABLE_NAME,
            'DELETE',
            (old_data->>'id')::uuid,
            old_data,
            NULL,
            user_id_val,
            NOW()
        );
        
        RETURN OLD;
        
    ELSIF (TG_OP = 'UPDATE') THEN
        old_data := to_jsonb(OLD);
        new_data := to_jsonb(NEW);
        
        -- Solo registrar si hubo cambios reales
        IF old_data IS DISTINCT FROM new_data THEN
            INSERT INTO audit_log (
                table_name,
                action,
                record_id,
                old_values,
                new_values,
                user_id,
                created_at
            ) VALUES (
                TG_TABLE_NAME,
                'UPDATE',
                (new_data->>'id')::uuid,
                old_data,
                new_data,
                user_id_val,
                NOW()
            );
        END IF;
        
        RETURN NEW;
        
    ELSIF (TG_OP = 'INSERT') THEN
        new_data := to_jsonb(NEW);
        
        INSERT INTO audit_log (
            table_name,
            action,
            record_id,
            old_values,
            new_values,
            user_id,
            created_at
        ) VALUES (
            TG_TABLE_NAME,
            'INSERT',
            (new_data->>'id')::uuid,
            NULL,
            new_data,
            user_id_val,
            NOW()
        );
        
        RETURN NEW;
    END IF;
    
    RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- TRIGGERS PARA TABLAS CRÍTICAS
-- ============================================

-- Clientes
DROP TRIGGER IF EXISTS audit_customers ON customers;
CREATE TRIGGER audit_customers
    AFTER INSERT OR UPDATE OR DELETE ON customers
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

-- Productos
DROP TRIGGER IF EXISTS audit_products ON products;
CREATE TRIGGER audit_products
    AFTER INSERT OR UPDATE OR DELETE ON products
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

-- Facturas de Venta
DROP TRIGGER IF EXISTS audit_sales_invoices ON sales_invoices;
CREATE TRIGGER audit_sales_invoices
    AFTER INSERT OR UPDATE OR DELETE ON sales_invoices
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

-- Órdenes de Compra
DROP TRIGGER IF EXISTS audit_purchase_orders ON purchase_orders;
CREATE TRIGGER audit_purchase_orders
    AFTER INSERT OR UPDATE OR DELETE ON purchase_orders
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

-- Pagos
DROP TRIGGER IF EXISTS audit_payments ON payments;
CREATE TRIGGER audit_payments
    AFTER INSERT OR UPDATE OR DELETE ON payments
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

-- Pagos a Proveedores
DROP TRIGGER IF EXISTS audit_supplier_payments ON supplier_payments;
CREATE TRIGGER audit_supplier_payments
    AFTER INSERT OR UPDATE OR DELETE ON supplier_payments
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

-- Gastos
DROP TRIGGER IF EXISTS audit_expenses ON expenses;
CREATE TRIGGER audit_expenses
    AFTER INSERT OR UPDATE OR DELETE ON expenses
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

-- Empleados
DROP TRIGGER IF EXISTS audit_employees ON employees;
CREATE TRIGGER audit_employees
    AFTER INSERT OR UPDATE OR DELETE ON employees
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

-- Nómina
DROP TRIGGER IF EXISTS audit_payroll ON payroll;
CREATE TRIGGER audit_payroll
    AFTER INSERT OR UPDATE OR DELETE ON payroll
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

-- Proveedores
DROP TRIGGER IF EXISTS audit_suppliers ON suppliers;
CREATE TRIGGER audit_suppliers
    AFTER INSERT OR UPDATE OR DELETE ON suppliers
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

-- Inventario
DROP TRIGGER IF EXISTS audit_inventory_movements ON inventory_movements;
CREATE TRIGGER audit_inventory_movements
    AFTER INSERT OR UPDATE OR DELETE ON inventory_movements
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

-- Usuarios (profiles)
DROP TRIGGER IF EXISTS audit_profiles ON profiles;
CREATE TRIGGER audit_profiles
    AFTER INSERT OR UPDATE OR DELETE ON profiles
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

-- ============================================
-- ÍNDICES PARA MEJORAR RENDIMIENTO
-- ============================================

CREATE INDEX IF NOT EXISTS idx_audit_log_table_name ON audit_log(table_name);
CREATE INDEX IF NOT EXISTS idx_audit_log_action ON audit_log(action);
CREATE INDEX IF NOT EXISTS idx_audit_log_user_id ON audit_log(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_log_created_at ON audit_log(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_log_record_id ON audit_log(record_id);

-- ============================================
-- POLÍTICAS RLS PARA AUDIT_LOG
-- ============================================

-- Solo administradores y gerentes pueden ver todos los logs
CREATE POLICY "Admins can view all audit logs"
ON audit_log FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = auth.uid()
        AND profiles.role IN ('admin', 'manager')
    )
);

-- Los usuarios pueden ver sus propios cambios
CREATE POLICY "Users can view own audit logs"
ON audit_log FOR SELECT
TO authenticated
USING (user_id = auth.uid());

COMMENT ON TABLE audit_log IS 'Registro completo de auditoría de cambios en el sistema';
COMMENT ON FUNCTION audit_trigger_function() IS 'Función trigger que registra automáticamente todos los cambios en tablas auditadas';
