-- Final setup script - Ensure all tables have required data
-- Run this after all other scripts

-- First, let's check what account_type values are allowed and update if needed
-- Remove the old constraint and add a more permissive one
DO $$
BEGIN
  -- Drop existing constraint if exists
  ALTER TABLE accounts DROP CONSTRAINT IF EXISTS accounts_account_type_check;
  
  -- Add new constraint with all needed types
  ALTER TABLE accounts ADD CONSTRAINT accounts_account_type_check 
    CHECK (account_type IN ('asset', 'liability', 'equity', 'revenue', 'expense', 'contra_asset', 'contra_liability', 'contra_equity'));
EXCEPTION
  WHEN others THEN
    -- Constraint might already be correct, continue
    NULL;
END $$;

-- Ensure contract types exist
INSERT INTO contract_types (id, code, name, description, has_fixed_term, max_duration_months, is_active)
VALUES 
  (gen_random_uuid(), 'INDEF', 'Término Indefinido', 'Contrato sin fecha de finalización', false, null, true),
  (gen_random_uuid(), 'FIJO', 'Término Fijo', 'Contrato con fecha de finalización definida', true, 36, true),
  (gen_random_uuid(), 'OBRA', 'Obra o Labor', 'Contrato por duración de proyecto específico', true, null, true),
  (gen_random_uuid(), 'APREN', 'Aprendizaje', 'Contrato de aprendizaje SENA', true, 24, true),
  (gen_random_uuid(), 'PREST', 'Prestación de Servicios', 'Contrato civil de prestación de servicios', true, 12, true)
ON CONFLICT DO NOTHING;

-- Ensure absence types exist
INSERT INTO absence_types (id, code, name, description, is_paid, requires_documentation, requires_approval, max_days_per_year, is_active)
VALUES 
  (gen_random_uuid(), 'VAC', 'Vacaciones', 'Vacaciones remuneradas anuales', true, false, true, 15, true),
  (gen_random_uuid(), 'INC', 'Incapacidad', 'Incapacidad médica', true, true, true, 180, true),
  (gen_random_uuid(), 'MAT', 'Licencia Maternidad', 'Licencia de maternidad', true, true, true, 126, true),
  (gen_random_uuid(), 'PAT', 'Licencia Paternidad', 'Licencia de paternidad', true, true, true, 14, true),
  (gen_random_uuid(), 'LUT', 'Licencia Luto', 'Licencia por fallecimiento familiar', true, true, true, 5, true),
  (gen_random_uuid(), 'PER', 'Permiso Personal', 'Permiso para asuntos personales', false, false, true, 5, true),
  (gen_random_uuid(), 'EST', 'Licencia Estudio', 'Licencia para estudios', false, true, true, 30, true),
  (gen_random_uuid(), 'SNG', 'Sin Goce de Sueldo', 'Permiso sin remuneración', false, false, true, 30, true)
ON CONFLICT DO NOTHING;

-- Ensure pipeline stages exist
INSERT INTO crm_pipeline_stages (id, name, stage_order, probability, color, description, is_active)
VALUES 
  (gen_random_uuid(), 'Prospecto', 1, 10, '#6366f1', 'Lead inicial identificado', true),
  (gen_random_uuid(), 'Contactado', 2, 20, '#8b5cf6', 'Primer contacto realizado', true),
  (gen_random_uuid(), 'Calificado', 3, 40, '#a855f7', 'Lead calificado con potencial', true),
  (gen_random_uuid(), 'Propuesta', 4, 60, '#d946ef', 'Propuesta enviada al cliente', true),
  (gen_random_uuid(), 'Negociación', 5, 80, '#ec4899', 'En proceso de negociación', true),
  (gen_random_uuid(), 'Cerrado Ganado', 6, 100, '#22c55e', 'Venta exitosa', true),
  (gen_random_uuid(), 'Cerrado Perdido', 7, 0, '#ef4444', 'Oportunidad perdida', true)
ON CONFLICT DO NOTHING;

-- Ensure knowledge base categories exist
INSERT INTO knowledge_base_categories (id, name, description, icon, order_index, is_active)
VALUES 
  (gen_random_uuid(), 'Primeros Pasos', 'Guías para comenzar a usar el sistema', 'book-open', 1, true),
  (gen_random_uuid(), 'Facturación', 'Preguntas sobre facturación y pagos', 'file-text', 2, true),
  (gen_random_uuid(), 'Inventario', 'Gestión de productos e inventario', 'package', 3, true),
  (gen_random_uuid(), 'Soporte Técnico', 'Problemas técnicos y soluciones', 'settings', 4, true),
  (gen_random_uuid(), 'Cuenta y Seguridad', 'Configuración de cuenta y seguridad', 'shield', 5, true)
ON CONFLICT DO NOTHING;

-- Add sample knowledge base articles
INSERT INTO knowledge_base_articles (id, category_id, title, slug, excerpt, content, status, tags, view_count, helpful_count, not_helpful_count)
SELECT 
  gen_random_uuid(),
  (SELECT id FROM knowledge_base_categories WHERE name = 'Primeros Pasos' LIMIT 1),
  'Cómo crear tu primera factura',
  'como-crear-primera-factura',
  'Aprende a crear facturas de venta en pocos pasos',
  E'## Crear una Factura\n\n1. Ve a **Ventas > Nueva Venta**\n2. Selecciona el cliente\n3. Agrega los productos\n4. Revisa los totales\n5. Haz clic en **Guardar Factura**\n\n### Consejos\n- Verifica el inventario antes de facturar\n- Configura los impuestos correctamente',
  'published',
  ARRAY['facturación', 'ventas', 'inicio'],
  0, 0, 0
WHERE NOT EXISTS (SELECT 1 FROM knowledge_base_articles WHERE slug = 'como-crear-primera-factura');

INSERT INTO knowledge_base_articles (id, category_id, title, slug, excerpt, content, status, tags, view_count, helpful_count, not_helpful_count)
SELECT 
  gen_random_uuid(),
  (SELECT id FROM knowledge_base_categories WHERE name = 'Inventario' LIMIT 1),
  'Gestión de Stock y Alertas',
  'gestion-stock-alertas',
  'Configura alertas de stock mínimo para tus productos',
  E'## Configurar Alertas de Stock\n\n1. Ve a **Productos > Lista de Productos**\n2. Edita el producto deseado\n3. Configura el **Stock Mínimo**\n4. El sistema te alertará cuando el stock sea bajo\n\n### Recomendaciones\n- Revisa el kardex regularmente\n- Programa conteos de inventario mensuales',
  'published',
  ARRAY['inventario', 'stock', 'alertas'],
  0, 0, 0
WHERE NOT EXISTS (SELECT 1 FROM knowledge_base_articles WHERE slug = 'gestion-stock-alertas');

-- Limpiar cuentas duplicadas antes de insertar nuevas
DELETE FROM accounts WHERE account_code IN ('1105', '1110', '1305', '1435', '1524', '1528', '2205', '2335', '2365', '2408', '2505', '3105', '3305', '3605', '3705', '4135', '4210', '4250', '4295', '5105', '5110', '5120', '5125', '5130', '5135', '5140', '5145', '5195', '5305', '6135');

-- Ensure basic accounts exist for accounting module (using correct account_type values)
INSERT INTO accounts (id, account_code, account_name, account_type, balance, description, status)
VALUES 
  -- Activos (asset)
  (gen_random_uuid(), '1105', 'Caja General', 'asset', 0, 'Efectivo en caja', 'active'),
  (gen_random_uuid(), '1110', 'Bancos', 'asset', 0, 'Cuentas bancarias', 'active'),
  (gen_random_uuid(), '1305', 'Clientes', 'asset', 0, 'Cuentas por cobrar clientes', 'active'),
  (gen_random_uuid(), '1435', 'Inventario de Mercancías', 'asset', 0, 'Mercancía para la venta', 'active'),
  (gen_random_uuid(), '1524', 'Equipo de Oficina', 'asset', 0, 'Mobiliario y equipos', 'active'),
  (gen_random_uuid(), '1528', 'Equipo de Computación', 'asset', 0, 'Computadores y tecnología', 'active'),
  -- Pasivos (liability)
  (gen_random_uuid(), '2205', 'Proveedores', 'liability', 0, 'Cuentas por pagar proveedores', 'active'),
  (gen_random_uuid(), '2335', 'Costos y Gastos por Pagar', 'liability', 0, 'Gastos pendientes de pago', 'active'),
  (gen_random_uuid(), '2365', 'Retención en la Fuente', 'liability', 0, 'Retenciones por pagar', 'active'),
  (gen_random_uuid(), '2408', 'IVA por Pagar', 'liability', 0, 'Impuesto a las ventas', 'active'),
  (gen_random_uuid(), '2505', 'Obligaciones Laborales', 'liability', 0, 'Prestaciones sociales', 'active'),
  -- Patrimonio (equity)
  (gen_random_uuid(), '3105', 'Capital Social', 'equity', 0, 'Aportes de socios', 'active'),
  (gen_random_uuid(), '3305', 'Reservas', 'equity', 0, 'Reservas legales', 'active'),
  (gen_random_uuid(), '3605', 'Utilidades del Ejercicio', 'equity', 0, 'Resultado del período', 'active'),
  (gen_random_uuid(), '3705', 'Utilidades Acumuladas', 'equity', 0, 'Utilidades de ejercicios anteriores', 'active'),
  -- Ingresos (revenue)
  (gen_random_uuid(), '4135', 'Comercio al por Mayor y Menor', 'revenue', 0, 'Ingresos por ventas', 'active'),
  (gen_random_uuid(), '4210', 'Financieros', 'revenue', 0, 'Ingresos financieros', 'active'),
  (gen_random_uuid(), '4250', 'Recuperaciones', 'revenue', 0, 'Recuperación de costos', 'active'),
  (gen_random_uuid(), '4295', 'Diversos', 'revenue', 0, 'Otros ingresos', 'active'),
  -- Gastos (expense)
  (gen_random_uuid(), '5105', 'Gastos de Personal', 'expense', 0, 'Nómina y prestaciones', 'active'),
  (gen_random_uuid(), '5110', 'Honorarios', 'expense', 0, 'Honorarios profesionales', 'active'),
  (gen_random_uuid(), '5120', 'Impuestos', 'expense', 0, 'Impuestos asumidos', 'active'),
  (gen_random_uuid(), '5125', 'Arrendamientos', 'expense', 0, 'Arriendos y alquileres', 'active'),
  (gen_random_uuid(), '5130', 'Seguros', 'expense', 0, 'Pólizas de seguros', 'active'),
  (gen_random_uuid(), '5135', 'Servicios', 'expense', 0, 'Servicios públicos y otros', 'active'),
  (gen_random_uuid(), '5140', 'Gastos Legales', 'expense', 0, 'Gastos legales y notariales', 'active'),
  (gen_random_uuid(), '5145', 'Mantenimiento', 'expense', 0, 'Mantenimiento y reparaciones', 'active'),
  (gen_random_uuid(), '5195', 'Diversos', 'expense', 0, 'Otros gastos operacionales', 'active'),
  (gen_random_uuid(), '5305', 'Gastos Financieros', 'expense', 0, 'Intereses y comisiones bancarias', 'active'),
  (gen_random_uuid(), '6135', 'Costo de Ventas', 'expense', 0, 'Costo de mercancía vendida', 'active');

-- Grant select to authenticated users on views
GRANT SELECT ON inventory_valuation TO authenticated;
GRANT SELECT ON financial_kpis TO authenticated;
GRANT SELECT ON financial_profit_loss TO authenticated;
GRANT SELECT ON cash_flow_statement TO authenticated;
GRANT SELECT ON returns_by_product TO authenticated;
GRANT SELECT ON returns_by_reason TO authenticated;
GRANT SELECT ON returns_monthly_trends TO authenticated;
GRANT SELECT ON payroll_period_summary TO authenticated;

-- Ensure attendance_config has at least one record
INSERT INTO attendance_config (id, default_start_time, default_end_time, late_tolerance_minutes, allowed_radius_meters, company_latitude, company_longitude, working_days, is_active)
SELECT 
  gen_random_uuid(), 
  '08:00:00', 
  '17:00:00', 
  15, 
  100, 
  4.6097, 
  -74.0817, 
  '["monday","tuesday","wednesday","thursday","friday"]'::jsonb, 
  true
WHERE NOT EXISTS (SELECT 1 FROM attendance_config LIMIT 1);
