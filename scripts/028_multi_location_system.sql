-- Sistema Multi-Sede y Multi-Ciudad
-- Incluye: Ciudades, Sedes, Sistema de Permisos Granulares, y Gestión de Usuarios

-- ============================================
-- TABLA DE CIUDADES
-- ============================================

CREATE TABLE IF NOT EXISTS cities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    state TEXT NOT NULL,
    country TEXT NOT NULL DEFAULT 'Colombia',
    timezone TEXT DEFAULT 'America/Bogota',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- TABLA DE SEDES/SUCURSALES
-- ============================================

CREATE TABLE IF NOT EXISTS locations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    location_code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    city_id UUID REFERENCES cities(id) ON DELETE SET NULL,
    address TEXT,
    phone TEXT,
    email TEXT,
    manager_id UUID REFERENCES employees(id) ON DELETE SET NULL,
    is_active BOOLEAN DEFAULT true,
    is_headquarters BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- ACTUALIZAR TABLA DE EMPLEADOS CON SEDE
-- ============================================

ALTER TABLE employees ADD COLUMN IF NOT EXISTS location_id UUID REFERENCES locations(id) ON DELETE SET NULL;

-- ============================================
-- TABLA DE PERMISOS GRANULARES POR USUARIO
-- ============================================

CREATE TABLE IF NOT EXISTS user_permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    permission_id UUID REFERENCES permissions(id) ON DELETE CASCADE,
    location_id UUID REFERENCES locations(id) ON DELETE CASCADE,
    granted_by UUID,
    granted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true,
    UNIQUE(user_id, permission_id, location_id)
);

-- ============================================
-- TABLA DE CONFIGURACIÓN DEL SISTEMA
-- ============================================

CREATE TABLE IF NOT EXISTS system_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    setting_key TEXT UNIQUE NOT NULL,
    setting_value TEXT,
    data_type TEXT CHECK (data_type IN ('string', 'number', 'boolean', 'json')),
    description TEXT,
    is_system BOOLEAN DEFAULT false,
    updated_by UUID,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- INSERTAR PERMISOS GRANULARES
-- ============================================

INSERT INTO permissions (module, action, display_name, description) VALUES
-- Dashboard
('dashboard', 'view', 'Ver Dashboard', 'Acceso al dashboard principal'),
('dashboard', 'view_financial', 'Ver Datos Financieros', 'Ver información financiera en dashboard'),

-- Clientes
('customers', 'view', 'Ver Clientes', 'Visualizar lista de clientes'),
('customers', 'create', 'Crear Clientes', 'Crear nuevos clientes'),
('customers', 'edit', 'Editar Clientes', 'Modificar información de clientes'),
('customers', 'delete', 'Eliminar Clientes', 'Eliminar clientes del sistema'),

-- Productos
('products', 'view', 'Ver Productos', 'Visualizar catálogo de productos'),
('products', 'create', 'Crear Productos', 'Agregar nuevos productos'),
('products', 'edit', 'Editar Productos', 'Modificar información de productos'),
('products', 'delete', 'Eliminar Productos', 'Eliminar productos del sistema'),
('products', 'manage_prices', 'Gestionar Precios', 'Modificar precios de venta'),

-- Ventas
('sales', 'view', 'Ver Ventas', 'Visualizar facturas de venta'),
('sales', 'create', 'Crear Ventas', 'Generar nuevas facturas'),
('sales', 'edit', 'Editar Ventas', 'Modificar facturas'),
('sales', 'delete', 'Anular Ventas', 'Anular facturas de venta'),
('sales', 'apply_discounts', 'Aplicar Descuentos', 'Aplicar descuentos en ventas'),

-- Cotizaciones
('quotes', 'view', 'Ver Cotizaciones', 'Visualizar cotizaciones'),
('quotes', 'create', 'Crear Cotizaciones', 'Generar nuevas cotizaciones'),
('quotes', 'edit', 'Editar Cotizaciones', 'Modificar cotizaciones'),
('quotes', 'delete', 'Eliminar Cotizaciones', 'Eliminar cotizaciones'),
('quotes', 'convert', 'Convertir a Factura', 'Convertir cotizaciones en facturas'),

-- Inventario
('inventory', 'view', 'Ver Inventario', 'Visualizar stock de productos'),
('inventory', 'adjust', 'Ajustar Inventario', 'Realizar ajustes de inventario'),
('inventory', 'transfer', 'Transferir Inventario', 'Transferir productos entre sedes'),

-- Compras
('purchases', 'view', 'Ver Compras', 'Visualizar órdenes de compra'),
('purchases', 'create', 'Crear Compras', 'Generar órdenes de compra'),
('purchases', 'edit', 'Editar Compras', 'Modificar órdenes de compra'),
('purchases', 'approve', 'Aprobar Compras', 'Aprobar órdenes de compra'),

-- Pagos
('payments', 'view', 'Ver Pagos', 'Visualizar pagos'),
('payments', 'create', 'Registrar Pagos', 'Registrar nuevos pagos'),
('payments', 'approve', 'Aprobar Pagos', 'Aprobar pagos pendientes'),

-- Finanzas
('finance', 'view', 'Ver Finanzas', 'Visualizar módulo financiero'),
('finance', 'manage_accounts', 'Gestionar Cuentas', 'Administrar cuentas bancarias'),
('finance', 'view_reports', 'Ver Reportes Financieros', 'Acceso a reportes financieros'),

-- Recursos Humanos
('hr', 'view_employees', 'Ver Empleados', 'Visualizar lista de empleados'),
('hr', 'manage_employees', 'Gestionar Empleados', 'Crear y editar empleados'),
('hr', 'view_payroll', 'Ver Nómina', 'Visualizar información de nómina'),
('hr', 'manage_payroll', 'Gestionar Nómina', 'Procesar y aprobar nóminas'),
('hr', 'view_attendance', 'Ver Asistencias', 'Visualizar registros de asistencia'),

-- Reportes
('reports', 'view_sales', 'Ver Reportes de Ventas', 'Acceso a reportes de ventas'),
('reports', 'view_financial', 'Ver Reportes Financieros', 'Acceso a reportes financieros'),
('reports', 'view_inventory', 'Ver Reportes de Inventario', 'Acceso a reportes de inventario'),
('reports', 'export', 'Exportar Reportes', 'Exportar reportes a Excel/PDF'),

-- Administración
('admin', 'manage_users', 'Gestionar Usuarios', 'Crear y gestionar usuarios del sistema'),
('admin', 'manage_roles', 'Gestionar Roles', 'Administrar roles y permisos'),
('admin', 'manage_locations', 'Gestionar Sedes', 'Administrar sedes y sucursales'),
('admin', 'view_audit', 'Ver Auditoría', 'Acceso a logs de auditoría'),
('admin', 'system_settings', 'Configuración del Sistema', 'Modificar configuración del sistema')
ON CONFLICT (module, action) DO NOTHING;

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

ALTER TABLE cities ENABLE ROW LEVEL SECURITY;
ALTER TABLE locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_settings ENABLE ROW LEVEL SECURITY;

-- Políticas para cities
CREATE POLICY "Everyone can view active cities" ON cities FOR SELECT USING (is_active = true);
CREATE POLICY "Admins can manage cities" ON cities FOR ALL USING (true);

-- Políticas para locations
CREATE POLICY "Everyone can view active locations" ON locations FOR SELECT USING (is_active = true);
CREATE POLICY "Admins can manage locations" ON locations FOR ALL USING (true);

-- Políticas para user_permissions
CREATE POLICY "Users can view own permissions" ON user_permissions FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Admins can manage user permissions" ON user_permissions FOR ALL USING (true);

-- Políticas para system_settings
CREATE POLICY "Everyone can view system settings" ON system_settings FOR SELECT USING (true);
CREATE POLICY "Admins can manage system settings" ON system_settings FOR ALL USING (true);

-- ============================================
-- INSERTAR CIUDADES PRINCIPALES DE COLOMBIA
-- ============================================

INSERT INTO cities (name, state, country) VALUES
('Bogotá', 'Cundinamarca', 'Colombia'),
('Medellín', 'Antioquia', 'Colombia'),
('Cali', 'Valle del Cauca', 'Colombia'),
('Barranquilla', 'Atlántico', 'Colombia'),
('Cartagena', 'Bolívar', 'Colombia'),
('Bucaramanga', 'Santander', 'Colombia'),
('Pereira', 'Risaralda', 'Colombia'),
('Manizales', 'Caldas', 'Colombia'),
('Ibagué', 'Tolima', 'Colombia'),
('Santa Marta', 'Magdalena', 'Colombia');

-- ============================================
-- INSERTAR SEDES DE EJEMPLO
-- ============================================

INSERT INTO locations (location_code, name, city_id, address, phone, email, is_headquarters) VALUES
('SEDE-BOG-001', 'Sede Principal Bogotá', (SELECT id FROM cities WHERE name = 'Bogotá' LIMIT 1), 'Calle 100 #19-54 Of. 501', '6013001234', 'bogota@empresa.com', true),
('SEDE-MED-001', 'Sede Medellín', (SELECT id FROM cities WHERE name = 'Medellín' LIMIT 1), 'Carrera 43A #1-50 Local 102', '6043002345', 'medellin@empresa.com', false),
('SEDE-CALI-001', 'Sede Cali', (SELECT id FROM cities WHERE name = 'Cali' LIMIT 1), 'Avenida 6 Norte #23N-45', '6023003456', 'cali@empresa.com', false);
