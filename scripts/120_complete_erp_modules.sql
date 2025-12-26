-- ============================================
-- SCRIPT 120: MÓDULOS COMPLETOS ERP
-- Contabilidad, Helpdesk, Conciliación, RRHH
-- ============================================

-- ============================================
-- 1. PLAN DE CUENTAS (PUC Colombia Simplificado)
-- ============================================

-- Fixed column name from 'code' to 'account_code' to match actual schema
INSERT INTO accounts (account_code, account_name, account_type, parent_id, status, description) VALUES
-- ACTIVOS (1)
('1', 'ACTIVOS', 'asset', NULL, 'active', 'Activos de la empresa'),
('11', 'EFECTIVO Y EQUIVALENTES', 'asset', NULL, 'active', 'Disponible'),
('1105', 'Caja', 'asset', NULL, 'active', 'Caja general'),
('110505', 'Caja General', 'asset', NULL, 'active', 'Caja principal'),
('110510', 'Cajas Menores', 'asset', NULL, 'active', 'Cajas menores'),
('1110', 'Bancos', 'asset', NULL, 'active', 'Cuentas bancarias'),
('111005', 'Bancos Nacionales', 'asset', NULL, 'active', 'Cuentas en bancos nacionales'),
('12', 'INVERSIONES', 'asset', NULL, 'active', 'Inversiones'),
('13', 'DEUDORES', 'asset', NULL, 'active', 'Cuentas por cobrar'),
('1305', 'Clientes', 'asset', NULL, 'active', 'Cartera de clientes'),
('1310', 'Cuentas por Cobrar', 'asset', NULL, 'active', 'Otras cuentas por cobrar'),
('1355', 'Anticipos y Avances', 'asset', NULL, 'active', 'Anticipos entregados'),
('1365', 'Cuentas por Cobrar Trabajadores', 'asset', NULL, 'active', 'Préstamos a empleados'),
('14', 'INVENTARIOS', 'asset', NULL, 'active', 'Inventarios'),
('1435', 'Mercancías', 'asset', NULL, 'active', 'Inventario de mercancías'),
('15', 'PROPIEDADES PLANTA Y EQUIPO', 'asset', NULL, 'active', 'Activos fijos'),
('1520', 'Maquinaria y Equipo', 'asset', NULL, 'active', 'Maquinaria'),
('1524', 'Equipo de Oficina', 'asset', NULL, 'active', 'Muebles y enseres'),
('1528', 'Equipo de Computación', 'asset', NULL, 'active', 'Computadores'),
('1540', 'Flota y Equipo de Transporte', 'asset', NULL, 'active', 'Vehículos'),
('1592', 'Depreciación Acumulada', 'asset', NULL, 'active', 'Depreciación'),

-- PASIVOS (2)
('2', 'PASIVOS', 'liability', NULL, 'active', 'Pasivos de la empresa'),
('21', 'OBLIGACIONES FINANCIERAS', 'liability', NULL, 'active', 'Deudas bancarias'),
('22', 'PROVEEDORES', 'liability', NULL, 'active', 'Cuentas por pagar proveedores'),
('2205', 'Proveedores Nacionales', 'liability', NULL, 'active', 'Proveedores del país'),
('2210', 'Proveedores del Exterior', 'liability', NULL, 'active', 'Proveedores extranjeros'),
('23', 'CUENTAS POR PAGAR', 'liability', NULL, 'active', 'Otras cuentas por pagar'),
('2335', 'Costos y Gastos por Pagar', 'liability', NULL, 'active', 'Gastos pendientes'),
('2365', 'Retención en la Fuente', 'liability', NULL, 'active', 'Retenciones'),
('2367', 'Impuesto a las Ventas Retenido', 'liability', NULL, 'active', 'IVA retenido'),
('2368', 'Impuesto de Industria y Comercio Retenido', 'liability', NULL, 'active', 'ICA retenido'),
('2370', 'Retenciones y Aportes de Nómina', 'liability', NULL, 'active', 'Aportes laborales'),
('2380', 'Acreedores Varios', 'liability', NULL, 'active', 'Otros acreedores'),
('24', 'IMPUESTOS GRAVÁMENES Y TASAS', 'liability', NULL, 'active', 'Impuestos'),
('2404', 'IVA por Pagar', 'liability', NULL, 'active', 'IVA ventas'),
('2408', 'Impuesto de Renta', 'liability', NULL, 'active', 'Renta'),
('25', 'OBLIGACIONES LABORALES', 'liability', NULL, 'active', 'Pasivos laborales'),
('2505', 'Salarios por Pagar', 'liability', NULL, 'active', 'Nómina pendiente'),
('2510', 'Cesantías Consolidadas', 'liability', NULL, 'active', 'Cesantías'),
('2515', 'Intereses sobre Cesantías', 'liability', NULL, 'active', 'Intereses cesantías'),
('2520', 'Prima de Servicios', 'liability', NULL, 'active', 'Primas'),
('2525', 'Vacaciones Consolidadas', 'liability', NULL, 'active', 'Vacaciones'),
('26', 'PASIVOS ESTIMADOS Y PROVISIONES', 'liability', NULL, 'active', 'Provisiones'),

-- PATRIMONIO (3)
('3', 'PATRIMONIO', 'equity', NULL, 'active', 'Patrimonio'),
('31', 'CAPITAL SOCIAL', 'equity', NULL, 'active', 'Capital'),
('3105', 'Capital Suscrito y Pagado', 'equity', NULL, 'active', 'Aportes socios'),
('33', 'RESERVAS', 'equity', NULL, 'active', 'Reservas'),
('3305', 'Reserva Legal', 'equity', NULL, 'active', 'Reserva obligatoria'),
('34', 'REVALORIZACIÓN DEL PATRIMONIO', 'equity', NULL, 'active', 'Revalorización'),
('36', 'RESULTADOS DEL EJERCICIO', 'equity', NULL, 'active', 'Utilidad/Pérdida'),
('3605', 'Utilidad del Ejercicio', 'equity', NULL, 'active', 'Ganancia del período'),
('3610', 'Pérdida del Ejercicio', 'equity', NULL, 'active', 'Pérdida del período'),
('37', 'RESULTADOS DE EJERCICIOS ANTERIORES', 'equity', NULL, 'active', 'Acumulados'),
('3705', 'Utilidades Acumuladas', 'equity', NULL, 'active', 'Ganancias anteriores'),
('3710', 'Pérdidas Acumuladas', 'equity', NULL, 'active', 'Pérdidas anteriores'),

-- INGRESOS (4)
('4', 'INGRESOS', 'revenue', NULL, 'active', 'Ingresos operacionales'),
('41', 'INGRESOS OPERACIONALES', 'revenue', NULL, 'active', 'Ventas'),
('4135', 'Comercio al por Mayor y Menor', 'revenue', NULL, 'active', 'Ventas de mercancía'),
('4140', 'Servicio de Transporte', 'revenue', NULL, 'active', 'Ingresos transporte'),
('4145', 'Actividades Inmobiliarias', 'revenue', NULL, 'active', 'Arriendos'),
('42', 'INGRESOS NO OPERACIONALES', 'revenue', NULL, 'active', 'Otros ingresos'),
('4210', 'Financieros', 'revenue', NULL, 'active', 'Intereses ganados'),
('4220', 'Arrendamientos', 'revenue', NULL, 'active', 'Arriendos recibidos'),
('4250', 'Recuperaciones', 'revenue', NULL, 'active', 'Recuperación cartera'),

-- GASTOS (5)
('5', 'GASTOS', 'expense', NULL, 'active', 'Gastos operacionales'),
('51', 'GASTOS DE ADMINISTRACIÓN', 'expense', NULL, 'active', 'Gastos administrativos'),
('5105', 'Gastos de Personal', 'expense', NULL, 'active', 'Nómina administrativa'),
('5110', 'Honorarios', 'expense', NULL, 'active', 'Honorarios profesionales'),
('5115', 'Impuestos', 'expense', NULL, 'active', 'Impuestos'),
('5120', 'Arrendamientos', 'expense', NULL, 'active', 'Arriendos'),
('5125', 'Contribuciones y Afiliaciones', 'expense', NULL, 'active', 'Aportes'),
('5130', 'Seguros', 'expense', NULL, 'active', 'Pólizas'),
('5135', 'Servicios', 'expense', NULL, 'active', 'Servicios públicos'),
('5140', 'Gastos Legales', 'expense', NULL, 'active', 'Legales'),
('5145', 'Mantenimiento y Reparaciones', 'expense', NULL, 'active', 'Mantenimientos'),
('5150', 'Adecuación e Instalación', 'expense', NULL, 'active', 'Adecuaciones'),
('5155', 'Gastos de Viaje', 'expense', NULL, 'active', 'Viáticos'),
('5160', 'Depreciaciones', 'expense', NULL, 'active', 'Depreciación'),
('5195', 'Diversos', 'expense', NULL, 'active', 'Otros gastos'),
('52', 'GASTOS DE VENTAS', 'expense', NULL, 'active', 'Gastos comerciales'),
('5205', 'Gastos de Personal Ventas', 'expense', NULL, 'active', 'Nómina ventas'),
('5210', 'Honorarios Ventas', 'expense', NULL, 'active', 'Comisiones'),
('5215', 'Publicidad y Propaganda', 'expense', NULL, 'active', 'Marketing'),
('53', 'GASTOS NO OPERACIONALES', 'expense', NULL, 'active', 'Otros gastos'),
('5305', 'Financieros', 'expense', NULL, 'active', 'Intereses pagados'),
('5310', 'Pérdida en Venta de Activos', 'expense', NULL, 'active', 'Pérdida venta'),
('5315', 'Gastos Extraordinarios', 'expense', NULL, 'active', 'Extraordinarios'),

-- COSTOS (6)
('6', 'COSTOS DE VENTAS', 'expense', NULL, 'active', 'Costo de mercancía vendida'),
('61', 'COSTO DE VENTAS', 'expense', NULL, 'active', 'CMV'),
('6135', 'Comercio al por Mayor y Menor', 'expense', NULL, 'active', 'Costo mercancía')
ON CONFLICT (account_code) DO UPDATE SET
  account_name = EXCLUDED.account_name,
  account_type = EXCLUDED.account_type,
  description = EXCLUDED.description;

-- ============================================
-- 2. TIPOS DE AUSENCIA PARA RRHH
-- ============================================

-- Create absence_types table if not exists
CREATE TABLE IF NOT EXISTS absence_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  is_paid BOOLEAN DEFAULT true,
  max_days_per_year INTEGER,
  requires_approval BOOLEAN DEFAULT true,
  requires_documentation BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE absence_types ENABLE ROW LEVEL SECURITY;

-- Create policy
DROP POLICY IF EXISTS "Everyone can view absence types" ON absence_types;
CREATE POLICY "Everyone can view absence types" ON absence_types FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admins can manage absence types" ON absence_types;
CREATE POLICY "Admins can manage absence types" ON absence_types FOR ALL USING (auth.role() = 'authenticated');

INSERT INTO absence_types (code, name, description, is_paid, max_days_per_year, requires_approval, requires_documentation) VALUES
('VAC', 'Vacaciones', 'Días de vacaciones anuales remuneradas', true, 15, true, false),
('INC', 'Incapacidad', 'Incapacidad médica', true, NULL, true, true),
('LIC', 'Licencia', 'Licencia personal', false, 5, true, false),
('MAT', 'Licencia Maternidad', 'Licencia por maternidad (18 semanas)', true, 126, true, true),
('PAT', 'Licencia Paternidad', 'Licencia por paternidad (2 semanas)', true, 14, true, true),
('LUT', 'Licencia Luto', 'Licencia por fallecimiento familiar (5 días)', true, 5, true, true),
('MAT_PRIV', 'Licencia Matrimonio', 'Licencia por matrimonio', true, 5, true, true),
('CAL', 'Calamidad Doméstica', 'Licencia por calamidad doméstica', true, NULL, true, false),
('PER', 'Permiso', 'Permiso personal (horas o día)', false, NULL, true, false),
('COM', 'Compensatorio', 'Día compensatorio por horas extras', true, NULL, true, false)
ON CONFLICT (code) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  is_paid = EXCLUDED.is_paid;

-- ============================================
-- 3. TIPOS DE CONTRATO LABORAL
-- ============================================

CREATE TABLE IF NOT EXISTS contract_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  has_fixed_term BOOLEAN DEFAULT false,
  max_duration_months INTEGER,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE contract_types ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Everyone can view contract types" ON contract_types;
CREATE POLICY "Everyone can view contract types" ON contract_types FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admins can manage contract types" ON contract_types;
CREATE POLICY "Admins can manage contract types" ON contract_types FOR ALL USING (auth.role() = 'authenticated');

INSERT INTO contract_types (code, name, description, has_fixed_term, max_duration_months) VALUES
('INDEF', 'Término Indefinido', 'Contrato a término indefinido', false, NULL),
('FIJO', 'Término Fijo', 'Contrato a término fijo (máximo 3 años)', true, 36),
('OBRA', 'Obra o Labor', 'Contrato por obra o labor determinada', true, NULL),
('PREST', 'Prestación de Servicios', 'Contrato de prestación de servicios', true, 12),
('APREND', 'Aprendizaje', 'Contrato de aprendizaje SENA', true, 24),
('OCAS', 'Ocasional', 'Trabajo ocasional (máximo 30 días)', true, 1)
ON CONFLICT (code) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description;

-- ============================================
-- 4. CONTRATOS DE EMPLEADOS
-- ============================================

CREATE TABLE IF NOT EXISTS employee_contracts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
  contract_type_id UUID REFERENCES contract_types(id),
  contract_number TEXT UNIQUE,
  start_date DATE NOT NULL,
  end_date DATE,
  base_salary NUMERIC(15,2) NOT NULL,
  salary_type TEXT DEFAULT 'monthly', -- monthly, daily, hourly
  work_schedule TEXT DEFAULT 'full_time', -- full_time, part_time, flexible
  weekly_hours INTEGER DEFAULT 48,
  probation_end_date DATE,
  position TEXT,
  department TEXT,
  terms_and_conditions TEXT,
  benefits JSONB DEFAULT '[]',
  status TEXT DEFAULT 'active', -- active, terminated, suspended, renewed
  termination_date DATE,
  termination_reason TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE employee_contracts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated users can view contracts" ON employee_contracts;
CREATE POLICY "Authenticated users can view contracts" ON employee_contracts FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can manage contracts" ON employee_contracts;
CREATE POLICY "Authenticated users can manage contracts" ON employee_contracts FOR ALL USING (auth.role() = 'authenticated');

-- ============================================
-- 5. BASE DE CONOCIMIENTO PARA HELPDESK
-- ============================================

CREATE TABLE IF NOT EXISTS knowledge_base_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  icon TEXT,
  parent_id UUID REFERENCES knowledge_base_categories(id),
  order_index INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE knowledge_base_categories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Everyone can view KB categories" ON knowledge_base_categories;
CREATE POLICY "Everyone can view KB categories" ON knowledge_base_categories FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admins can manage KB categories" ON knowledge_base_categories;
CREATE POLICY "Admins can manage KB categories" ON knowledge_base_categories FOR ALL USING (auth.role() = 'authenticated');

CREATE TABLE IF NOT EXISTS knowledge_base_articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES knowledge_base_categories(id),
  title TEXT NOT NULL,
  slug TEXT UNIQUE,
  content TEXT NOT NULL,
  excerpt TEXT,
  tags TEXT[],
  view_count INTEGER DEFAULT 0,
  helpful_count INTEGER DEFAULT 0,
  not_helpful_count INTEGER DEFAULT 0,
  status TEXT DEFAULT 'draft', -- draft, published, archived
  author_id UUID REFERENCES auth.users(id),
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE knowledge_base_articles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Everyone can view published articles" ON knowledge_base_articles;
CREATE POLICY "Everyone can view published articles" ON knowledge_base_articles FOR SELECT USING (status = 'published' OR auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admins can manage articles" ON knowledge_base_articles;
CREATE POLICY "Admins can manage articles" ON knowledge_base_articles FOR ALL USING (auth.role() = 'authenticated');

-- Insert sample KB categories
INSERT INTO knowledge_base_categories (name, description, icon, order_index) VALUES
('Primeros Pasos', 'Guías para comenzar a usar el sistema', 'BookOpen', 1),
('Facturación', 'Preguntas frecuentes sobre facturación', 'FileText', 2),
('Inventario', 'Ayuda con gestión de inventario', 'Package', 3),
('Contabilidad', 'Guías de módulos contables', 'Calculator', 4),
('Recursos Humanos', 'Ayuda con nómina y empleados', 'Users', 5),
('Configuración', 'Configuración del sistema', 'Settings', 6)
ON CONFLICT DO NOTHING;

-- ============================================
-- 6. POLÍTICAS RLS PARA HELPDESK
-- ============================================

ALTER TABLE customer_support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_support_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated users can view tickets" ON customer_support_tickets;
CREATE POLICY "Authenticated users can view tickets" ON customer_support_tickets FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can manage tickets" ON customer_support_tickets;
CREATE POLICY "Authenticated users can manage tickets" ON customer_support_tickets FOR ALL USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can view messages" ON customer_support_messages;
CREATE POLICY "Authenticated users can view messages" ON customer_support_messages FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can manage messages" ON customer_support_messages;
CREATE POLICY "Authenticated users can manage messages" ON customer_support_messages FOR ALL USING (auth.role() = 'authenticated');

-- ============================================
-- 7. TRANSACCIONES BANCARIAS PARA CONCILIACIÓN
-- ============================================

-- Ensure bank_accounts table has RLS
ALTER TABLE bank_statement_transactions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated view bank transactions" ON bank_statement_transactions;
CREATE POLICY "Authenticated view bank transactions" ON bank_statement_transactions FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated manage bank transactions" ON bank_statement_transactions;
CREATE POLICY "Authenticated manage bank transactions" ON bank_statement_transactions FOR ALL USING (auth.role() = 'authenticated');

-- ============================================
-- 8. ÍNDICES PARA MEJOR RENDIMIENTO
-- ============================================

CREATE INDEX IF NOT EXISTS idx_accounts_code ON accounts(account_code);
CREATE INDEX IF NOT EXISTS idx_accounts_type ON accounts(account_type);
CREATE INDEX IF NOT EXISTS idx_journal_entries_date ON journal_entries(entry_date);
CREATE INDEX IF NOT EXISTS idx_journal_entry_lines_account ON journal_entry_lines(account_id);
CREATE INDEX IF NOT EXISTS idx_time_off_employee ON time_off_requests(employee_id);
CREATE INDEX IF NOT EXISTS idx_time_off_status ON time_off_requests(status);
CREATE INDEX IF NOT EXISTS idx_tickets_status ON customer_support_tickets(status);
CREATE INDEX IF NOT EXISTS idx_tickets_customer ON customer_support_tickets(customer_id);
CREATE INDEX IF NOT EXISTS idx_bank_transactions_date ON bank_statement_transactions(transaction_date);
CREATE INDEX IF NOT EXISTS idx_bank_transactions_reconciled ON bank_statement_transactions(is_reconciled);

-- ============================================
-- VERIFICACIÓN FINAL
-- ============================================

DO $$
BEGIN
  RAISE NOTICE 'Script 120 ejecutado correctamente';
  RAISE NOTICE 'Tablas creadas/actualizadas:';
  RAISE NOTICE '  - accounts (PUC)';
  RAISE NOTICE '  - absence_types';
  RAISE NOTICE '  - contract_types';
  RAISE NOTICE '  - employee_contracts';
  RAISE NOTICE '  - knowledge_base_categories';
  RAISE NOTICE '  - knowledge_base_articles';
  RAISE NOTICE 'RLS habilitado en todas las tablas';
END $$;
