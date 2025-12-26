-- Script para simplificar el sistema de permisos
-- Elimina el concepto de roles y usa solo permisos granulares asignados directamente a usuarios

-- Paso 1: Remover las tablas de roles (solo si existen)
DROP TABLE IF EXISTS role_permissions CASCADE;
DROP TABLE IF EXISTS user_roles CASCADE;
DROP TABLE IF EXISTS roles CASCADE;

-- Paso 2: Actualizar la tabla de permisos con todos los permisos granulares necesarios
DELETE FROM permissions;

INSERT INTO permissions (module, action, display_name, description) VALUES
-- Dashboard
('dashboard', 'view', 'Ver Dashboard', 'Acceso al panel principal del sistema'),
-- Clientes
('customers', 'view', 'Ver Clientes', 'Ver listado y detalles de clientes'),
('customers', 'create', 'Crear Clientes', 'Registrar nuevos clientes'),
('customers', 'edit', 'Editar Clientes', 'Modificar información de clientes'),
('customers', 'delete', 'Eliminar Clientes', 'Eliminar clientes del sistema'),
-- Productos
('products', 'view', 'Ver Productos', 'Ver catálogo de productos'),
('products', 'create', 'Crear Productos', 'Agregar nuevos productos'),
('products', 'edit', 'Editar Productos', 'Modificar información de productos'),
('products', 'delete', 'Eliminar Productos', 'Eliminar productos'),
('products', 'view_cost', 'Ver Costos', 'Ver precios de compra de productos'),
-- Categorías
('categories', 'view', 'Ver Categorías', 'Ver categorías de productos'),
('categories', 'manage', 'Gestionar Categorías', 'Crear, editar y eliminar categorías'),
-- Ventas
('sales', 'view', 'Ver Ventas', 'Ver listado de facturas de venta'),
('sales', 'create', 'Crear Ventas', 'Generar nuevas facturas'),
('sales', 'edit', 'Editar Ventas', 'Modificar facturas'),
('sales', 'delete', 'Anular Ventas', 'Anular facturas de venta'),
-- Cotizaciones
('quotes', 'view', 'Ver Cotizaciones', 'Ver listado de cotizaciones'),
('quotes', 'create', 'Crear Cotizaciones', 'Generar nuevas cotizaciones'),
('quotes', 'edit', 'Editar Cotizaciones', 'Modificar cotizaciones'),
('quotes', 'delete', 'Eliminar Cotizaciones', 'Eliminar cotizaciones'),
('quotes', 'convert', 'Convertir a Factura', 'Convertir cotizaciones en facturas'),
-- Notas de Crédito
('credit_notes', 'view', 'Ver Notas de Crédito', 'Ver notas de crédito'),
('credit_notes', 'create', 'Crear Notas de Crédito', 'Generar notas de crédito'),
-- Pagos
('payments', 'view', 'Ver Pagos', 'Ver registro de pagos recibidos'),
('payments', 'create', 'Registrar Pagos', 'Registrar nuevos pagos'),
('payments', 'edit', 'Editar Pagos', 'Modificar pagos registrados'),
('payments', 'delete', 'Eliminar Pagos', 'Eliminar registros de pago'),
-- Compras
('purchases', 'view', 'Ver Compras', 'Ver órdenes de compra'),
('purchases', 'create', 'Crear Compras', 'Generar órdenes de compra'),
('purchases', 'edit', 'Editar Compras', 'Modificar órdenes de compra'),
('purchases', 'delete', 'Eliminar Compras', 'Eliminar órdenes de compra'),
('purchases', 'receive', 'Recibir Mercancía', 'Registrar recepción de productos'),
-- Proveedores
('suppliers', 'view', 'Ver Proveedores', 'Ver listado de proveedores'),
('suppliers', 'create', 'Crear Proveedores', 'Registrar nuevos proveedores'),
('suppliers', 'edit', 'Editar Proveedores', 'Modificar información de proveedores'),
('suppliers', 'delete', 'Eliminar Proveedores', 'Eliminar proveedores'),
-- Pagos a Proveedores
('supplier_payments', 'view', 'Ver Pagos a Proveedores', 'Ver pagos realizados'),
('supplier_payments', 'create', 'Registrar Pagos a Proveedores', 'Registrar pagos'),
('supplier_payments', 'edit', 'Editar Pagos a Proveedores', 'Modificar pagos'),
('supplier_payments', 'delete', 'Eliminar Pagos a Proveedores', 'Eliminar pagos'),
-- Inventario
('inventory', 'view', 'Ver Inventario', 'Ver niveles de inventario'),
('inventory', 'adjust', 'Ajustar Inventario', 'Realizar ajustes de inventario'),
('inventory', 'view_movements', 'Ver Movimientos', 'Ver historial de movimientos'),
-- Finanzas
('finance', 'view', 'Ver Finanzas', 'Ver información financiera'),
('finance', 'manage_expenses', 'Gestionar Gastos', 'Registrar y editar gastos'),
('finance', 'manage_income', 'Gestionar Ingresos', 'Registrar y editar ingresos adicionales'),
('finance', 'view_dashboard', 'Ver Dashboard Financiero', 'Ver KPIs y análisis financiero'),
-- Recursos Humanos - Empleados
('employees', 'view', 'Ver Empleados', 'Ver listado de empleados'),
('employees', 'create', 'Crear Empleados', 'Registrar nuevos empleados'),
('employees', 'edit', 'Editar Empleados', 'Modificar información de empleados'),
('employees', 'delete', 'Eliminar Empleados', 'Eliminar empleados'),
('employees', 'view_salary', 'Ver Salarios', 'Ver información salarial'),
-- Recursos Humanos - Nómina
('payroll', 'view', 'Ver Nómina', 'Ver información de nómina'),
('payroll', 'process', 'Procesar Nómina', 'Calcular y procesar nómina'),
('payroll', 'approve', 'Aprobar Nómina', 'Aprobar nómina para pago'),
('payroll', 'manage_periods', 'Gestionar Períodos', 'Crear y cerrar períodos de nómina'),
('payroll', 'manage_novelties', 'Gestionar Novedades', 'Registrar horas extras, bonos, etc'),
('payroll', 'view_reports', 'Ver Reportes de Nómina', 'Generar reportes de nómina'),
-- Recursos Humanos - Préstamos
('loans', 'view', 'Ver Préstamos', 'Ver préstamos de empleados'),
('loans', 'manage', 'Gestionar Préstamos', 'Crear y administrar préstamos'),
-- Recursos Humanos - Liquidaciones
('settlements', 'view', 'Ver Liquidaciones', 'Ver liquidaciones finales'),
('settlements', 'create', 'Crear Liquidaciones', 'Generar liquidaciones finales'),
-- Asistencia
('attendance', 'view', 'Ver Asistencia', 'Ver registros de asistencia'),
('attendance', 'checkin', 'Marcar Asistencia', 'Registrar entrada/salida'),
('attendance', 'view_all', 'Ver Todas las Asistencias', 'Ver asistencia de todos los empleados'),
('attendance', 'manage', 'Gestionar Asistencia', 'Editar y aprobar asistencias'),
('attendance', 'view_reports', 'Ver Reportes de Asistencia', 'Generar reportes de asistencia'),
-- Reportes
('reports', 'view', 'Ver Reportes', 'Acceso al módulo de reportes'),
('reports', 'export', 'Exportar Reportes', 'Exportar reportes a Excel/PDF'),
-- Auditoría
('audit', 'view', 'Ver Auditoría', 'Ver logs de auditoría del sistema'),
-- Administración
('admin', 'manage_users', 'Gestionar Usuarios', 'Crear y administrar usuarios'),
('admin', 'manage_permissions', 'Asignar Permisos', 'Asignar permisos a usuarios'),
('admin', 'manage_locations', 'Gestionar Sedes', 'Administrar ciudades y sedes'),
('admin', 'manage_settings', 'Configurar Sistema', 'Acceso a configuración del sistema');

-- Paso 3: Asegurar índices para rendimiento
CREATE INDEX IF NOT EXISTS idx_user_permissions_user_id ON user_permissions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_permissions_permission_id ON user_permissions(permission_id);
CREATE INDEX IF NOT EXISTS idx_user_permissions_active ON user_permissions(is_active) WHERE is_active = true;

-- Paso 4: NO intentar eliminar la columna role si tiene dependencias
-- En su lugar, solo la dejamos pero ya no la usamos en el código
-- Si deseas eliminarla, primero debes eliminar todas las vistas, triggers o funciones que la referencien
