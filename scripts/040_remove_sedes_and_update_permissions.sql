-- Eliminar sistema de sedes y actualizar permisos
-- Fecha: 2025-01-19

-- Paso 1: Eliminar la columna location_id de user_permissions
-- Primero eliminar la restricción única que incluye location_id
ALTER TABLE user_permissions DROP CONSTRAINT IF EXISTS user_permissions_user_id_permission_id_location_id_key;

-- Eliminar la columna location_id
ALTER TABLE user_permissions DROP COLUMN IF EXISTS location_id;

-- Agregar nueva restricción única sin location_id
ALTER TABLE user_permissions ADD CONSTRAINT user_permissions_user_id_permission_id_unique UNIQUE (user_id, permission_id);

-- Paso 2: Hacer location_id opcional en employees
ALTER TABLE employees ALTER COLUMN location_id DROP NOT NULL;

-- Paso 3: Actualizar permisos existentes con mejores nombres y descripciones
DELETE FROM permissions WHERE module = 'admin' AND action = 'manage_locations';

-- Permisos actualizados y nuevos
INSERT INTO permissions (module, action, display_name, description) VALUES
-- Dashboard
('dashboard', 'view', 'Ver Dashboard', 'Acceso al panel principal del sistema'),
('dashboard', 'view_all_stats', 'Ver Todas las Estadísticas', 'Ver estadísticas completas de todos los módulos'),

-- Clientes - Permisos más granulares
('customers', 'view', 'Ver Clientes', 'Ver lista de clientes'),
('customers', 'create', 'Crear Clientes', 'Registrar nuevos clientes'),
('customers', 'edit', 'Editar Clientes', 'Modificar información de clientes'),
('customers', 'delete', 'Eliminar Clientes', 'Eliminar clientes del sistema'),
('customers', 'export', 'Exportar Clientes', 'Exportar datos de clientes a Excel/PDF'),

-- Productos - Permisos granulares
('products', 'view', 'Ver Productos', 'Ver catálogo de productos'),
('products', 'create', 'Crear Productos', 'Agregar nuevos productos'),
('products', 'edit', 'Editar Productos', 'Modificar información de productos'),
('products', 'delete', 'Eliminar Productos', 'Eliminar productos del catálogo'),
('products', 'manage_categories', 'Gestionar Categorías', 'Crear y editar categorías de productos'),
('products', 'adjust_prices', 'Ajustar Precios', 'Modificar precios de productos masivamente'),

-- Inventario
('inventory', 'view', 'Ver Inventario', 'Consultar niveles de inventario'),
('inventory', 'adjust', 'Ajustar Inventario', 'Realizar ajustes manuales de inventario'),
('inventory', 'movements', 'Ver Movimientos', 'Consultar historial de movimientos'),
('inventory', 'reports', 'Reportes de Inventario', 'Generar reportes de inventario'),

-- Ventas - Permisos detallados
('sales', 'view', 'Ver Ventas', 'Consultar facturas y ventas'),
('sales', 'create', 'Crear Ventas', 'Registrar nuevas ventas y facturas'),
('sales', 'edit', 'Editar Ventas', 'Modificar ventas y facturas'),
('sales', 'delete', 'Eliminar Ventas', 'Eliminar ventas y facturas'),
('sales', 'quotes', 'Gestionar Cotizaciones', 'Crear y gestionar cotizaciones'),
('sales', 'approve_discounts', 'Aprobar Descuentos', 'Autorizar descuentos en ventas'),
('sales', 'cancel_invoices', 'Cancelar Facturas', 'Anular facturas emitidas'),

-- Devoluciones
('returns', 'view', 'Ver Devoluciones', 'Consultar devoluciones de productos'),
('returns', 'create', 'Procesar Devoluciones', 'Registrar devoluciones y notas de crédito'),
('returns', 'approve', 'Aprobar Devoluciones', 'Autorizar devoluciones'),

-- Pagos
('payments', 'view', 'Ver Pagos', 'Consultar pagos recibidos'),
('payments', 'create', 'Registrar Pagos', 'Registrar cobros y pagos'),
('payments', 'delete', 'Eliminar Pagos', 'Eliminar registros de pago'),

-- Créditos
('credits', 'view', 'Ver Créditos', 'Consultar acuerdos de crédito'),
('credits', 'create', 'Crear Créditos', 'Establecer acuerdos de pago a crédito'),
('credits', 'approve', 'Aprobar Créditos', 'Autorizar créditos a clientes'),
('credits', 'manage_installments', 'Gestionar Cuotas', 'Administrar cuotas de crédito'),

-- Compras
('purchases', 'view', 'Ver Compras', 'Consultar órdenes de compra'),
('purchases', 'create', 'Crear Compras', 'Registrar nuevas órdenes de compra'),
('purchases', 'edit', 'Editar Compras', 'Modificar órdenes de compra'),
('purchases', 'delete', 'Eliminar Compras', 'Eliminar órdenes de compra'),
('purchases', 'approve', 'Aprobar Compras', 'Autorizar órdenes de compra'),
('purchases', 'receive', 'Recibir Mercancía', 'Confirmar recepción de productos'),

-- Proveedores
('suppliers', 'view', 'Ver Proveedores', 'Consultar proveedores'),
('suppliers', 'create', 'Crear Proveedores', 'Registrar nuevos proveedores'),
('suppliers', 'edit', 'Editar Proveedores', 'Modificar información de proveedores'),
('suppliers', 'delete', 'Eliminar Proveedores', 'Eliminar proveedores'),
('suppliers', 'payments', 'Pagos a Proveedores', 'Registrar pagos a proveedores'),

-- Recursos Humanos
('hr', 'view', 'Ver RR.HH.', 'Acceso al módulo de recursos humanos'),
('hr', 'employees_view', 'Ver Empleados', 'Consultar información de empleados'),
('hr', 'employees_create', 'Crear Empleados', 'Registrar nuevos empleados'),
('hr', 'employees_edit', 'Editar Empleados', 'Modificar información de empleados'),
('hr', 'employees_delete', 'Eliminar Empleados', 'Eliminar empleados'),
('hr', 'payroll_view', 'Ver Nómina', 'Consultar nóminas procesadas'),
('hr', 'payroll_process', 'Procesar Nómina', 'Calcular y procesar nómina'),
('hr', 'payroll_approve', 'Aprobar Nómina', 'Autorizar pagos de nómina'),
('hr', 'attendance_view', 'Ver Asistencia', 'Consultar registros de asistencia'),
('hr', 'attendance_manage', 'Gestionar Asistencia', 'Modificar y justificar asistencias'),
('hr', 'loans_view', 'Ver Préstamos', 'Consultar préstamos de empleados'),
('hr', 'loans_create', 'Crear Préstamos', 'Otorgar préstamos a empleados'),
('hr', 'loans_approve', 'Aprobar Préstamos', 'Autorizar préstamos'),
('hr', 'settlements', 'Liquidaciones', 'Procesar liquidaciones de empleados'),

-- Finanzas y Contabilidad
('finance', 'view', 'Ver Finanzas', 'Acceso al módulo financiero'),
('finance', 'accounts_view', 'Ver Cuentas', 'Consultar plan de cuentas'),
('finance', 'accounts_manage', 'Gestionar Cuentas', 'Crear y editar cuentas contables'),
('finance', 'journal_view', 'Ver Asientos', 'Consultar asientos contables'),
('finance', 'journal_create', 'Crear Asientos', 'Registrar asientos contables'),
('finance', 'journal_approve', 'Aprobar Asientos', 'Autorizar asientos contables'),
('finance', 'expenses_view', 'Ver Gastos', 'Consultar gastos'),
('finance', 'expenses_create', 'Crear Gastos', 'Registrar gastos'),
('finance', 'bank_accounts', 'Cuentas Bancarias', 'Gestionar cuentas bancarias'),
('finance', 'reconciliation', 'Conciliación Bancaria', 'Realizar conciliaciones'),
('finance', 'budgets', 'Presupuestos', 'Crear y gestionar presupuestos'),
('finance', 'cost_centers', 'Centros de Costo', 'Administrar centros de costo'),

-- CRM
('crm', 'view', 'Ver CRM', 'Acceso al módulo CRM'),
('crm', 'pipeline', 'Pipeline de Ventas', 'Gestionar pipeline de oportunidades'),
('crm', 'opportunities_create', 'Crear Oportunidades', 'Registrar nuevas oportunidades'),
('crm', 'opportunities_edit', 'Editar Oportunidades', 'Modificar oportunidades'),
('crm', 'interactions', 'Registrar Interacciones', 'Documentar contactos con clientes'),
('crm', 'tasks', 'Gestionar Tareas', 'Crear y asignar tareas de seguimiento'),
('crm', 'campaigns', 'Campañas de Marketing', 'Administrar campañas'),

-- Reportes
('reports', 'view', 'Ver Reportes', 'Acceso al módulo de reportes'),
('reports', 'sales', 'Reportes de Ventas', 'Generar reportes de ventas'),
('reports', 'inventory', 'Reportes de Inventario', 'Generar reportes de inventario'),
('reports', 'financial', 'Reportes Financieros', 'Generar reportes financieros'),
('reports', 'hr', 'Reportes de RR.HH.', 'Generar reportes de recursos humanos'),
('reports', 'customers', 'Reportes de Clientes', 'Generar reportes de clientes'),
('reports', 'export', 'Exportar Reportes', 'Exportar reportes a Excel/PDF'),

-- Administración
('admin', 'view', 'Ver Administración', 'Acceso al módulo de administración'),
('admin', 'users', 'Gestionar Usuarios', 'Administrar usuarios del sistema'),
('admin', 'permissions', 'Gestionar Permisos', 'Asignar permisos a usuarios'),
('admin', 'system_settings', 'Configuración del Sistema', 'Modificar configuraciones generales'),
('admin', 'audit_logs', 'Ver Logs de Auditoría', 'Consultar historial de cambios'),
('admin', 'backup', 'Respaldos', 'Crear y restaurar respaldos'),

-- Chatbot
('chatbot', 'use', 'Usar Asistente IA', 'Acceso al chatbot inteligente'),
('chatbot', 'advanced', 'Funciones Avanzadas IA', 'Usar funciones avanzadas del chatbot')

ON CONFLICT (module, action) DO UPDATE SET
  display_name = EXCLUDED.display_name,
  description = EXCLUDED.description;

-- Actualizar políticas RLS de user_permissions
DROP POLICY IF EXISTS "Users can view own permissions" ON user_permissions;
DROP POLICY IF EXISTS "Admins can manage user permissions" ON user_permissions;

CREATE POLICY "Users can view own permissions" ON user_permissions
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage user permissions" ON user_permissions
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );
