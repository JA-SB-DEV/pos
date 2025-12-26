-- Traducir nombres de permisos al español

-- Actualizar permisos existentes con nombres en español
UPDATE permissions SET 
  display_name = 'Ver Dashboard',
  description = 'Acceso al panel principal del sistema'
WHERE module = 'dashboard' AND action = 'view';

UPDATE permissions SET 
  display_name = 'Ver Clientes',
  description = 'Ver listado de clientes'
WHERE module = 'customers' AND action = 'view';

UPDATE permissions SET 
  display_name = 'Crear Clientes',
  description = 'Crear nuevos clientes'
WHERE module = 'customers' AND action = 'create';

UPDATE permissions SET 
  display_name = 'Editar Clientes',
  description = 'Modificar información de clientes'
WHERE module = 'customers' AND action = 'edit';

UPDATE permissions SET 
  display_name = 'Eliminar Clientes',
  description = 'Eliminar clientes del sistema'
WHERE module = 'customers' AND action = 'delete';

UPDATE permissions SET 
  display_name = 'Ver Productos',
  description = 'Ver catálogo de productos'
WHERE module = 'products' AND action = 'view';

UPDATE permissions SET 
  display_name = 'Crear Productos',
  description = 'Agregar nuevos productos'
WHERE module = 'products' AND action = 'create';

UPDATE permissions SET 
  display_name = 'Editar Productos',
  description = 'Modificar productos existentes'
WHERE module = 'products' AND action = 'edit';

UPDATE permissions SET 
  display_name = 'Eliminar Productos',
  description = 'Eliminar productos del catálogo'
WHERE module = 'products' AND action = 'delete';

UPDATE permissions SET 
  display_name = 'Ver Inventario',
  description = 'Consultar niveles de inventario'
WHERE module = 'inventory' AND action = 'view';

UPDATE permissions SET 
  display_name = 'Ajustar Inventario',
  description = 'Realizar ajustes de inventario'
WHERE module = 'inventory' AND action = 'adjust';

UPDATE permissions SET 
  display_name = 'Ver Facturas',
  description = 'Consultar facturas de venta'
WHERE module = 'sales' AND action = 'view';

UPDATE permissions SET 
  display_name = 'Crear Facturas',
  description = 'Generar nuevas facturas'
WHERE module = 'sales' AND action = 'create';

UPDATE permissions SET 
  display_name = 'Editar Facturas',
  description = 'Modificar facturas existentes'
WHERE module = 'sales' AND action = 'edit';

UPDATE permissions SET 
  display_name = 'Anular Facturas',
  description = 'Anular facturas emitidas'
WHERE module = 'sales' AND action = 'void';

UPDATE permissions SET 
  display_name = 'Ver Cotizaciones',
  description = 'Consultar cotizaciones'
WHERE module = 'quotes' AND action = 'view';

UPDATE permissions SET 
  display_name = 'Crear Cotizaciones',
  description = 'Generar nuevas cotizaciones'
WHERE module = 'quotes' AND action = 'create';

UPDATE permissions SET 
  display_name = 'Editar Cotizaciones',
  description = 'Modificar cotizaciones'
WHERE module = 'quotes' AND action = 'edit';

UPDATE permissions SET 
  display_name = 'Convertir a Factura',
  description = 'Convertir cotizaciones en facturas'
WHERE module = 'quotes' AND action = 'convert';

UPDATE permissions SET 
  display_name = 'Ver Pagos',
  description = 'Consultar pagos recibidos'
WHERE module = 'payments' AND action = 'view';

UPDATE permissions SET 
  display_name = 'Registrar Pagos',
  description = 'Registrar nuevos pagos'
WHERE module = 'payments' AND action = 'create';

UPDATE permissions SET 
  display_name = 'Ver Finanzas',
  description = 'Acceso al módulo financiero'
WHERE module = 'finance' AND action = 'view';

UPDATE permissions SET 
  display_name = 'Gestionar Gastos',
  description = 'Registrar y gestionar gastos'
WHERE module = 'finance' AND action = 'manage_expenses';

UPDATE permissions SET 
  display_name = 'Gestionar Ingresos',
  description = 'Registrar y gestionar ingresos'
WHERE module = 'finance' AND action = 'manage_income';

UPDATE permissions SET 
  display_name = 'Ver Reportes Financieros',
  description = 'Acceso a reportes y análisis financieros'
WHERE module = 'finance' AND action = 'view_reports';

UPDATE permissions SET 
  display_name = 'Ver Empleados',
  description = 'Consultar información de empleados'
WHERE module = 'hr' AND action = 'view';

UPDATE permissions SET 
  display_name = 'Crear Empleados',
  description = 'Agregar nuevos empleados'
WHERE module = 'hr' AND action = 'create';

UPDATE permissions SET 
  display_name = 'Editar Empleados',
  description = 'Modificar información de empleados'
WHERE module = 'hr' AND action = 'edit';

UPDATE permissions SET 
  display_name = 'Eliminar Empleados',
  description = 'Eliminar empleados del sistema'
WHERE module = 'hr' AND action = 'delete';

UPDATE permissions SET 
  display_name = 'Gestionar Nómina',
  description = 'Calcular y procesar nómina'
WHERE module = 'payroll' AND action = 'manage';

UPDATE permissions SET 
  display_name = 'Aprobar Nómina',
  description = 'Aprobar liquidaciones de nómina'
WHERE module = 'payroll' AND action = 'approve';

UPDATE permissions SET 
  display_name = 'Ver Asistencias',
  description = 'Consultar registros de asistencia'
WHERE module = 'attendance' AND action = 'view';

UPDATE permissions SET 
  display_name = 'Gestionar Asistencias',
  description = 'Administrar sistema de asistencias'
WHERE module = 'attendance' AND action = 'manage';

UPDATE permissions SET 
  display_name = 'Ver Reportes',
  description = 'Acceso a reportes del sistema'
WHERE module = 'reports' AND action = 'view';

UPDATE permissions SET 
  display_name = 'Exportar Reportes',
  description = 'Exportar reportes a Excel/PDF'
WHERE module = 'reports' AND action = 'export';

UPDATE permissions SET 
  display_name = 'Administrar Sistema',
  description = 'Acceso completo de administrador'
WHERE module = 'admin' AND action = 'full_access';

UPDATE permissions SET 
  display_name = 'Gestionar Usuarios',
  description = 'Crear y gestionar usuarios'
WHERE module = 'admin' AND action = 'manage_users';

UPDATE permissions SET 
  display_name = 'Gestionar Permisos',
  description = 'Asignar permisos a usuarios'
WHERE module = 'admin' AND action = 'manage_permissions';

UPDATE permissions SET 
  display_name = 'Ver Auditoría',
  description = 'Consultar logs de auditoría'
WHERE module = 'admin' AND action = 'view_audit';

-- Traducir nombres de módulos
UPDATE permissions SET module = 'tablero' WHERE module = 'dashboard';
UPDATE permissions SET module = 'clientes' WHERE module = 'customers';
UPDATE permissions SET module = 'productos' WHERE module = 'products';
UPDATE permissions SET module = 'inventario' WHERE module = 'inventory';
UPDATE permissions SET module = 'ventas' WHERE module = 'sales';
UPDATE permissions SET module = 'cotizaciones' WHERE module = 'quotes';
UPDATE permissions SET module = 'pagos' WHERE module = 'payments';
UPDATE permissions SET module = 'finanzas' WHERE module = 'finance';
UPDATE permissions SET module = 'rrhh' WHERE module = 'hr';
UPDATE permissions SET module = 'nomina' WHERE module = 'payroll';
UPDATE permissions SET module = 'asistencia' WHERE module = 'attendance';
UPDATE permissions SET module = 'reportes' WHERE module = 'reports';
UPDATE permissions SET module = 'administracion' WHERE module = 'admin';
