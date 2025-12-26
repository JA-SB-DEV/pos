-- ===========================================
-- KYROS ERP - DATOS DE DEMOSTRACIÓN COMPLETOS
-- Script: 122_complete_demo_data.sql
-- ===========================================

-- Limpiar datos existentes para evitar duplicados
DELETE FROM crm_opportunities WHERE opportunity_number LIKE 'OPP-%';
DELETE FROM customer_support_tickets WHERE ticket_number LIKE 'TKT-%';
DELETE FROM expenses WHERE expense_number LIKE 'GAS-%';
DELETE FROM sales_invoices WHERE invoice_number LIKE 'FAC-%';
DELETE FROM products WHERE product_code LIKE 'PROD-%';
DELETE FROM customers WHERE customer_code LIKE 'CLI-%';
DELETE FROM suppliers WHERE supplier_code LIKE 'PROV-%';
DELETE FROM employees WHERE employee_code LIKE 'EMP-%';

-- ===========================================
-- 1. MONEDAS Y TASAS DE CAMBIO
-- ===========================================
INSERT INTO currencies (code, name, symbol, is_base, is_active, decimal_places)
VALUES 
  ('COP', 'Peso Colombiano', '$', true, true, 0),
  ('USD', 'Dólar Estadounidense', 'US$', false, true, 2),
  ('EUR', 'Euro', '€', false, true, 2)
ON CONFLICT (code) DO NOTHING;

-- ===========================================
-- 2. CIUDADES Y UBICACIONES
-- ===========================================
INSERT INTO cities (name, state, country, timezone, is_active)
VALUES 
  ('Bogotá', 'Cundinamarca', 'Colombia', 'America/Bogota', true),
  ('Medellín', 'Antioquia', 'Colombia', 'America/Bogota', true),
  ('Cali', 'Valle del Cauca', 'Colombia', 'America/Bogota', true)
ON CONFLICT DO NOTHING;

-- ===========================================
-- 3. TURNOS DE TRABAJO
-- ===========================================
INSERT INTO attendance_shifts (name, start_time, end_time, break_duration_minutes, is_default)
VALUES 
  ('Turno Mañana', '06:00:00', '14:00:00', 30, false),
  ('Turno Tarde', '14:00:00', '22:00:00', 30, false),
  ('Turno Oficina', '08:00:00', '17:00:00', 60, true)
ON CONFLICT DO NOTHING;

-- ===========================================
-- 4. CATEGORÍAS DE PRODUCTOS
-- ===========================================
INSERT INTO product_categories (name, description)
VALUES 
  ('Computadores', 'Laptops, desktops y equipos de cómputo'),
  ('Monitores', 'Pantallas y monitores para computador'),
  ('Periféricos', 'Teclados, mouse, webcams y accesorios'),
  ('Electrodomésticos', 'Neveras, lavadoras y electrodomésticos'),
  ('Muebles Oficina', 'Escritorios, sillas y archivadores')
ON CONFLICT DO NOTHING;

-- ===========================================
-- 5. PROVEEDORES
-- ===========================================
INSERT INTO suppliers (supplier_code, company_name, contact_name, email, phone, address, city, country, tax_id, payment_terms, status)
VALUES 
  ('PROV-001', 'Tech Solutions S.A.S', 'Carlos Rodríguez', 'ventas@techsolutions.co', '+57 1 345678', 'Cra 15 # 88-21', 'Bogotá', 'Colombia', '900123456', 30, 'active'),
  ('PROV-002', 'Importadora Digital Ltda', 'María González', 'comercial@importadora.com', '+57 1 456789', 'Calle 72 # 10-34', 'Bogotá', 'Colombia', '900234567', 45, 'active'),
  ('PROV-003', 'Electro Hogar Nacional', 'Pedro Martínez', 'pedidos@electrohogar.co', '+57 4 567890', 'Av El Poblado # 1-23', 'Medellín', 'Colombia', '900345678', 30, 'active')
ON CONFLICT DO NOTHING;

-- ===========================================
-- 6. PRODUCTOS
-- ===========================================
INSERT INTO products (product_code, name, description, category_id, purchase_price, sale_price, stock_quantity, min_stock_level, max_stock_level, unit, tax_rate, status, supplier_id)
SELECT 
  p.code, p.name, p.description,
  (SELECT id FROM product_categories WHERE name = p.category LIMIT 1),
  p.purchase_price, p.sale_price, p.stock, p.min_stock, p.max_stock, p.unit, 19, 'active',
  (SELECT id FROM suppliers WHERE supplier_code = p.supplier LIMIT 1)
FROM (VALUES
  ('PROD-001', 'Laptop HP 15 Ryzen 5', 'Laptop HP 15.6 AMD Ryzen 5 8GB RAM', 'Computadores', 1850000, 2499000, 25, 5, 50, 'unidad', 'PROV-001'),
  ('PROD-002', 'Laptop Lenovo IdeaPad', 'Laptop Lenovo 15.6 Intel Core i5 8GB RAM', 'Computadores', 2100000, 2899000, 18, 5, 40, 'unidad', 'PROV-002'),
  ('PROD-003', 'Monitor Samsung 27', 'Monitor Samsung 27 Curvo FHD 75Hz', 'Monitores', 650000, 899000, 35, 10, 60, 'unidad', 'PROV-002'),
  ('PROD-004', 'Teclado Logitech MK270', 'Combo teclado y mouse inalambrico', 'Periféricos', 65000, 99000, 80, 20, 150, 'unidad', 'PROV-002'),
  ('PROD-005', 'Nevera Samsung 255L', 'Nevera Samsung RT25 255L No Frost', 'Electrodomésticos', 1450000, 1899000, 8, 2, 15, 'unidad', 'PROV-003'),
  ('PROD-006', 'Silla Ejecutiva', 'Silla ergonomica ejecutiva mesh', 'Muebles Oficina', 350000, 499000, 25, 8, 50, 'unidad', 'PROV-001')
) AS p(code, name, description, category, purchase_price, sale_price, stock, min_stock, max_stock, unit, supplier)
ON CONFLICT DO NOTHING;

-- ===========================================
-- 7. CLIENTES
-- ===========================================
INSERT INTO customers (customer_code, customer_type, company_name, contact_name, email, phone, address, city, country, tax_id, credit_limit, payment_terms, status)
VALUES 
  ('CLI-001', 'corporate', 'Constructora Edificar S.A.S', 'Roberto Mendez', 'compras@edificar.com', '+57 1 310123', 'Cra 11 # 93-46', 'Bogotá', 'Colombia', '900111222', 50000000, 30, 'active'),
  ('CLI-002', 'corporate', 'Almacenes Gran Via Ltda', 'Patricia Vega', 'proveeduria@granvia.com', '+57 2 444556', 'Av 6N # 23-45', 'Cali', 'Colombia', '900222333', 30000000, 30, 'active'),
  ('CLI-003', 'corporate', 'Hoteles del Caribe S.A', 'Fernando Castro', 'compras@hotelcaribe.com', '+57 5 666778', 'Av San Martin # 8-12', 'Bogotá', 'Colombia', '900333444', 80000000, 45, 'active'),
  ('CLI-004', 'corporate', 'Colegio San Ignacio', 'Martha Ruiz', 'coordinacion@sanignacio.edu', '+57 4 333445', 'Calle 48 # 68-45', 'Medellín', 'Colombia', '900444555', 25000000, 30, 'active'),
  ('CLI-005', 'individual', NULL, 'Carlos Perez', 'carlos.perez@gmail.com', '+57 310 555123', 'Calle 85 # 15-23', 'Bogotá', 'Colombia', '79123456', 5000000, 0, 'active'),
  ('CLI-006', 'individual', NULL, 'Maria Lopez', 'mflopez@hotmail.com', '+57 315 666234', 'Cra 43A # 1-50', 'Medellín', 'Colombia', '32456789', 3000000, 0, 'active')
ON CONFLICT DO NOTHING;

-- ===========================================
-- 8. EMPLEADOS
-- ===========================================
INSERT INTO employees (employee_code, first_name, last_name, email, phone, tax_id, date_of_birth, hire_date, position, department, salary, salary_type, employment_type, contract_type, eps_name, afp_name, bank_account, transport_allowance, status)
VALUES 
  ('EMP-001', 'Juan Carlos', 'Rodriguez Silva', 'jrodriguez@kyros.com', '+57 310 111223', '79852147', '1985-03-15', '2020-01-15', 'Gerente General', 'Direccion', 12000000, 'monthly', 'full_time', 'indefinite', 'Sura EPS', 'Porvenir', 'Bancolombia 12345678901', false, 'active'),
  ('EMP-002', 'Maria Elena', 'Gonzalez Perez', 'mgonzalez@kyros.com', '+57 315 222334', '52963258', '1990-07-22', '2021-03-01', 'Directora Comercial', 'Comercial', 8500000, 'monthly', 'full_time', 'indefinite', 'Nueva EPS', 'Proteccion', 'Davivienda 98765432102', false, 'active'),
  ('EMP-003', 'Pedro Antonio', 'Martinez Lopez', 'pmartinez@kyros.com', '+57 320 333445', '80147369', '1988-11-30', '2019-06-15', 'Contador', 'Finanzas', 6500000, 'monthly', 'full_time', 'indefinite', 'Sanitas', 'Porvenir', 'BBVA 45678901203', false, 'active'),
  ('EMP-004', 'Ana Maria', 'Lopez Castro', 'alopez@kyros.com', '+57 311 444556', '53258147', '1992-04-18', '2022-01-10', 'Ejecutiva Ventas', 'Comercial', 3200000, 'monthly', 'full_time', 'indefinite', 'Compensar', 'Colfondos', 'Bancolombia 23456789004', true, 'active'),
  ('EMP-005', 'Carlos Eduardo', 'Gomez Vargas', 'cgomez@kyros.com', '+57 318 555667', '1023456789', '1995-09-25', '2022-06-01', 'Ejecutivo Ventas', 'Comercial', 3200000, 'monthly', 'full_time', 'indefinite', 'Famisanar', 'Old Mutual', 'Banco Bogota 34567890105', true, 'active'),
  ('EMP-006', 'Laura Patricia', 'Sanchez Mejia', 'lsanchez@kyros.com', '+57 314 666778', '1098765432', '1993-12-08', '2021-09-15', 'Analista RRHH', 'RRHH', 4200000, 'monthly', 'full_time', 'indefinite', 'Sura EPS', 'Proteccion', 'Davivienda 56789012306', true, 'active')
ON CONFLICT DO NOTHING;

-- ===========================================
-- 9. FACTURAS DE VENTA
-- ===========================================
INSERT INTO sales_invoices (invoice_number, customer_id, invoice_date, due_date, status, payment_status, subtotal, tax_amount, total_amount, currency_code)
SELECT 
  'FAC-' || LPAD(ROW_NUMBER() OVER()::text, 6, '0'),
  (SELECT id FROM customers WHERE customer_code = c.customer_code LIMIT 1),
  c.invoice_date::date,
  (c.invoice_date + INTERVAL '30 days')::date,
  c.status,
  c.payment_status,
  c.subtotal,
  c.subtotal * 0.19,
  c.subtotal * 1.19,
  'COP'
FROM (VALUES
  ('CLI-001', (NOW() - INTERVAL '60 days')::timestamp, 'completed', 'paid', 8500000),
  ('CLI-002', (NOW() - INTERVAL '45 days')::timestamp, 'completed', 'paid', 4200000),
  ('CLI-003', (NOW() - INTERVAL '30 days')::timestamp, 'completed', 'paid', 12000000),
  ('CLI-004', (NOW() - INTERVAL '20 days')::timestamp, 'completed', 'pending', 6800000),
  ('CLI-005', (NOW() - INTERVAL '10 days')::timestamp, 'completed', 'paid', 950000),
  ('CLI-006', (NOW() - INTERVAL '5 days')::timestamp, 'pending', 'pending', 2800000)
) AS c(customer_code, invoice_date, status, payment_status, subtotal)
ON CONFLICT DO NOTHING;

-- ===========================================
-- 10. GASTOS
-- ===========================================
INSERT INTO expenses (expense_number, description, amount, category, payment_date, payment_method, status)
VALUES 
  ('GAS-000001', 'Arriendo oficina sede principal', 8500000, 'rent', CURRENT_DATE - INTERVAL '15 days', 'transfer', 'approved'),
  ('GAS-000002', 'Servicios publicos', 1200000, 'utilities', CURRENT_DATE - INTERVAL '10 days', 'transfer', 'approved'),
  ('GAS-000003', 'Internet fibra optica', 450000, 'utilities', CURRENT_DATE - INTERVAL '10 days', 'transfer', 'approved'),
  ('GAS-000004', 'Publicidad Google Ads', 2500000, 'marketing', CURRENT_DATE - INTERVAL '8 days', 'credit_card', 'approved'),
  ('GAS-000005', 'Papeleria oficina', 320000, 'supplies', CURRENT_DATE - INTERVAL '3 days', 'petty_cash', 'approved')
ON CONFLICT DO NOTHING;

-- ===========================================
-- 11. ETAPAS DEL PIPELINE CRM
-- ===========================================
INSERT INTO crm_pipeline_stages (name, stage_order, probability, color, description, is_active)
VALUES 
  ('Prospecto', 1, 10, '#6366f1', 'Lead inicial sin calificar', true),
  ('Contactado', 2, 25, '#8b5cf6', 'Primer contacto realizado', true),
  ('Calificado', 3, 50, '#a855f7', 'Oportunidad calificada con presupuesto', true),
  ('Propuesta', 4, 70, '#d946ef', 'Propuesta comercial enviada', true),
  ('Negociacion', 5, 85, '#ec4899', 'En proceso de negociacion final', true),
  ('Cerrado Ganado', 6, 100, '#22c55e', 'Venta cerrada exitosamente', true),
  ('Cerrado Perdido', 7, 0, '#ef4444', 'Oportunidad perdida', true)
ON CONFLICT DO NOTHING;

-- ===========================================
-- 12. OPORTUNIDADES CRM
-- ===========================================
INSERT INTO crm_opportunities (opportunity_number, title, customer_id, stage_id, value, probability, expected_close_date, source, status, description)
SELECT 
  o.number,
  o.title,
  (SELECT id FROM customers WHERE customer_code = o.customer LIMIT 1),
  (SELECT id FROM crm_pipeline_stages WHERE name = o.stage LIMIT 1),
  o.value,
  o.prob,
  o.close_date::date,
  o.source,
  'open',
  o.description
FROM (VALUES
  ('OPP-001', 'Renovacion equipos computo', 'CLI-001', 'Propuesta', 45000000, 70, (CURRENT_DATE + INTERVAL '15 days')::timestamp, 'referral', 'Renovacion de 20 laptops para area administrativa'),
  ('OPP-002', 'Dotacion hotel', 'CLI-003', 'Negociacion', 85000000, 85, (CURRENT_DATE + INTERVAL '7 days')::timestamp, 'website', 'Smart TVs y equipos para 50 habitaciones'),
  ('OPP-003', 'Equipamiento aulas', 'CLI-004', 'Calificado', 32000000, 50, (CURRENT_DATE + INTERVAL '30 days')::timestamp, 'cold_call', 'Monitores y equipos para 15 aulas'),
  ('OPP-004', 'Mobiliario oficinas', 'CLI-002', 'Contactado', 18000000, 25, (CURRENT_DATE + INTERVAL '45 days')::timestamp, 'trade_show', 'Escritorios y sillas para nueva sede')
) AS o(number, title, customer, stage, value, prob, close_date, source, description)
ON CONFLICT DO NOTHING;

-- ===========================================
-- 13. TICKETS DE SOPORTE
-- ===========================================
INSERT INTO customer_support_tickets (ticket_number, customer_id, subject, category, priority, status)
SELECT
  t.number,
  (SELECT id FROM customers WHERE customer_code = t.customer LIMIT 1),
  t.subject,
  t.category,
  t.priority,
  t.status
FROM (VALUES
  ('TKT-001', 'CLI-001', 'Laptop no enciende', 'technical', 'high', 'open'),
  ('TKT-002', 'CLI-003', 'Consulta garantia', 'warranty', 'medium', 'in_progress'),
  ('TKT-003', 'CLI-005', 'Solicitud factura', 'billing', 'low', 'resolved'),
  ('TKT-004', 'CLI-004', 'Capacitacion equipos', 'training', 'medium', 'open')
) AS t(number, customer, subject, category, priority, status)
ON CONFLICT DO NOTHING;

-- ===========================================
-- 14. TIPOS DE CONTRATO
-- ===========================================
INSERT INTO contract_types (code, name, description, has_fixed_term, max_duration_months, is_active)
VALUES 
  ('IND', 'Contrato Indefinido', 'Contrato a termino indefinido', false, NULL, true),
  ('FIJ', 'Contrato Fijo', 'Contrato a termino fijo', true, 36, true),
  ('OBR', 'Obra o Labor', 'Contrato por obra o labor', true, NULL, true),
  ('APR', 'Aprendizaje', 'Contrato de aprendizaje SENA', true, 24, true),
  ('PSE', 'Prestacion Servicios', 'Contrato prestacion servicios', true, 12, true)
ON CONFLICT DO NOTHING;

-- ===========================================
-- 15. TIPOS DE AUSENCIA
-- ===========================================
INSERT INTO absence_types (code, name, description, is_paid, max_days_per_year, requires_approval, requires_documentation, is_active)
VALUES 
  ('VAC', 'Vacaciones', 'Vacaciones remuneradas anuales', true, 15, true, false, true),
  ('INC', 'Incapacidad', 'Incapacidad medica', true, 180, true, true, true),
  ('MAT', 'Licencia Maternidad', 'Licencia de maternidad', true, 126, true, true, true),
  ('PAT', 'Licencia Paternidad', 'Licencia de paternidad', true, 14, true, true, true),
  ('LUT', 'Licencia Luto', 'Licencia por luto', true, 5, true, true, true),
  ('PER', 'Permiso Personal', 'Permiso personal no remunerado', false, 5, true, false, true)
ON CONFLICT DO NOTHING;

-- ===========================================
-- 16. BASE DE CONOCIMIENTO
-- ===========================================
INSERT INTO knowledge_base_categories (name, description, icon, order_index, is_active)
VALUES 
  ('Primeros Pasos', 'Guias para comenzar', 'rocket', 1, true),
  ('Ventas', 'Modulo de ventas', 'shopping-cart', 2, true),
  ('Inventario', 'Gestion de productos', 'package', 3, true),
  ('RRHH', 'Recursos humanos', 'users', 4, true),
  ('Finanzas', 'Contabilidad y reportes', 'dollar-sign', 5, true)
ON CONFLICT DO NOTHING;

-- ===========================================
-- 17. PERMISOS DEL SISTEMA
-- ===========================================
INSERT INTO permissions (module, action, display_name, description)
VALUES 
  ('dashboard', 'view', 'Ver Dashboard', 'Acceso al dashboard principal'),
  ('customers', 'view', 'Ver Clientes', 'Ver lista de clientes'),
  ('customers', 'create', 'Crear Clientes', 'Crear nuevos clientes'),
  ('customers', 'edit', 'Editar Clientes', 'Editar informacion de clientes'),
  ('customers', 'delete', 'Eliminar Clientes', 'Eliminar clientes'),
  ('products', 'view', 'Ver Productos', 'Ver lista de productos'),
  ('products', 'create', 'Crear Productos', 'Crear nuevos productos'),
  ('products', 'edit', 'Editar Productos', 'Editar informacion de productos'),
  ('products', 'delete', 'Eliminar Productos', 'Eliminar productos'),
  ('sales', 'view', 'Ver Ventas', 'Ver lista de ventas'),
  ('sales', 'create', 'Crear Ventas', 'Crear nuevas ventas'),
  ('inventory', 'view', 'Ver Inventario', 'Ver inventario'),
  ('inventory', 'manage', 'Gestionar Inventario', 'Gestionar movimientos de inventario'),
  ('hr', 'view', 'Ver RRHH', 'Ver modulo de recursos humanos'),
  ('hr', 'manage', 'Gestionar RRHH', 'Gestionar empleados y nomina'),
  ('finance', 'view', 'Ver Finanzas', 'Ver modulo de finanzas'),
  ('finance', 'manage', 'Gestionar Finanzas', 'Gestionar contabilidad'),
  ('reports', 'view', 'Ver Reportes', 'Ver reportes del sistema'),
  ('reports', 'export', 'Exportar Reportes', 'Exportar reportes'),
  ('settings', 'view', 'Ver Configuracion', 'Ver configuracion del sistema'),
  ('settings', 'manage', 'Gestionar Configuracion', 'Modificar configuracion'),
  ('audit', 'view', 'Ver Auditoria', 'Ver logs de auditoria'),
  ('helpdesk', 'view', 'Ver Helpdesk', 'Ver tickets de soporte'),
  ('helpdesk', 'manage', 'Gestionar Helpdesk', 'Gestionar tickets'),
  ('approvals', 'view', 'Ver Aprobaciones', 'Ver solicitudes de aprobacion'),
  ('approvals', 'manage', 'Gestionar Aprobaciones', 'Aprobar o rechazar solicitudes')
ON CONFLICT DO NOTHING;

-- ===========================================
-- 18. CONFIGURACIÓN DE ASISTENCIA
-- ===========================================
INSERT INTO attendance_config (
  company_latitude, 
  company_longitude, 
  allowed_radius_meters, 
  late_tolerance_minutes, 
  default_start_time, 
  default_end_time, 
  working_days, 
  is_active
)
VALUES (
  4.6097,
  -74.0817,
  200,
  15,
  '08:00:00',
  '17:00:00',
  '["monday", "tuesday", "wednesday", "thursday", "friday"]',
  true
)
ON CONFLICT DO NOTHING;

-- ===========================================
-- FIN DEL SCRIPT
-- ===========================================
